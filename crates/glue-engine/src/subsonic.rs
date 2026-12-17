//! GLUE as a music server for players on the home network (ADR 0215): GLUE Home answers the OpenSubsonic API
//! (https://opensubsonic.netlify.app), so Music Assistant (Home Assistant's), and any Subsonic app, plays the library as
//! GLUE has it: its songs, artists and albums, its playlists, ratings and favourites, covers, and each set mixed by GLUE
//! Home as one long song.
//! - Off unless switched on in GLUE Home's settings, with a user name and a password (`subsonic: { on, port, user,
//!   password }`); it listens on every address of this computer, on its own port (4040 unless set), only while GLUE Home
//!   runs (Stop closes it).
//! - The served collections are the ones GLUE Home shares (`library::shared`), each one a music folder. Only this
//!   computer's songs: a song of another computer of a shared collection isn't here to stream.
//! - Reads come from the engine's stores; changes (a rating, a star, a playlist) go through `Engine::edit`, as a GLUE
//!   tab's do, so the one writer stays the engine and the shared sync carries them to the other devices.
//! - Favourites (stars) are a GLUE playlist, "Favourites": seen and changed in GLUE too. Albums and artists have no
//!   stars in GLUE: starring them changes nothing.
//! - A song is sent as its file (byte ranges, so players seek); nothing is converted. A set (a playlist mixed as a set,
//!   ADR 0199) is a song of the album "Mixed sets" (and of the playlist of that name): GLUE Home mixes it as it's
//!   streamed (ADR 0204) and sends it as 16-bit WAV.
use crate::{text, truthy, Engine, Host};
use md5::{Digest, Md5};
use serde_json::{json, Map, Value};
use std::collections::{HashMap, HashSet};
use std::io::Read;
use std::sync::{Arc, Mutex};

/// The Subsonic API version answered; the port when none is set.
pub const API: &str = "1.16.1";
pub const DEFAULT_PORT: u16 = 4040;
/// The name of the playlist that holds the favourites.
pub const FAVOURITES: &str = "Favourites";
const MIXES: &str = "Mixed sets";
const GLUE_ARTIST: &str = "GLUE";
/// The sets' album in a list of albums.
const MIXED: usize = usize::MAX;

/// The server: where it listens, why it couldn't, and the collections as last read (by the engine's revision).
#[derive(Default)]
pub struct Serve {
  cur: Mutex<Option<Listening>>,
  error: Mutex<Option<String>>,
  libs: Mutex<Option<Libs>>,
}

/// Its port, its server, the thread taking its requests.
type Listening = (u16, Arc<tiny_http::Server>, std::thread::JoinHandle<()>);
/// The collections as read at a revision of the library, with the served ones' setting then.
type Libs = (u64, String, Arc<Vec<Lib>>);

/// The settings that switch it on, or None (off, or GLUE Home stopped, or no user name or password yet).
pub struct Settings { pub port: u16, pub user: String, pub password: String }
pub fn settings(cfg: &Value) -> Option<Settings> {
  let s = &cfg["subsonic"];
  if !truthy(s.get("on")) || cfg["running"] == Value::Bool(false) { return None; }
  let (user, password) = (text(s, "user"), text(s, "password"));
  if user.trim().is_empty() || password.is_empty() { return None; }
  let port = s["port"].as_u64().filter(|p| (1024..=65535).contains(p)).map(|p| p as u16).unwrap_or(DEFAULT_PORT);
  Some(Settings { port, user: user.trim().to_string(), password })
}

/// The parameters of a request (a name can come more than once: `id`, `songIdToAdd`).
pub type Params = Vec<(String, String)>;
fn arg(q: &Params, k: &str) -> Option<String> { q.iter().find(|(a, _)| a == k).map(|(_, v)| v.clone()) }
fn args(q: &Params, k: &str) -> Vec<String> { q.iter().filter(|(a, _)| a == k).map(|(_, v)| v.clone()).collect() }
fn num(q: &Params, k: &str, d: usize, max: usize) -> usize { arg(q, k).and_then(|v| v.parse().ok()).unwrap_or(d).min(max) }

/// What a request gets.
#[derive(Debug)]
pub enum Reply {
  /// `subsonic-response`'s content (besides status and version).
  Ok(Value),
  /// A Subsonic error (10 a parameter missing, 40 wrong user or password, 50 not allowed, 70 not found, 0 other).
  Fail(u32, String),
  /// A song's file.
  File { path: String, typ: String },
  /// Bytes (a cover).
  Bytes { data: Vec<u8>, typ: String },
  /// A set mixed here: its session, its length and the first frame to send (44.1 kHz).
  Mix { set: String, length: usize, from: usize },
}
fn fail(code: u32, m: &str) -> Reply { Reply::Fail(code, m.to_string()) }
fn missing(k: &str) -> Reply { Reply::Fail(10, format!("Required parameter is missing: {k}")) }
fn not_found() -> Reply { fail(70, "Not found") }

// ---- the library, read once per change ---------------------------------------------------------------------------------
/// One served collection (a music folder).
pub struct Lib {
  p: String, c: String, folder: usize, name: String,
  songs: Vec<Song>, by: HashMap<String, usize>,
  albums: Vec<Album>, album_by: HashMap<String, usize>,
  artists: Vec<Artist>, artist_by: HashMap<String, usize>,
  lists: Vec<List>, mixes: Vec<Mix>,
  /// The favourites' playlist: its id, its songs, when it was made.
  favs: Option<(String, HashSet<String>, String)>,
}
struct Song { id: String, title: String, artist: String, album: String, genre: String, year: Option<i64>, duration: f64, size: u64, suffix: String, typ: String, rating: Option<f64>, added: String, bpm: Option<f64>, path: String, album_ix: usize,
  /** What the file is, as GLUE read it: sample rate, bits, channels, kbps (0 unknown). */
  rate: u64, bits: u64, channels: u64, kbps: u64 }
struct Album { key: String, name: String, artist: String, artist_key: String, songs: Vec<usize>, year: Option<i64>, genre: String, added: String, duration: f64 }
struct Artist { key: String, name: String, albums: Vec<usize> }
struct List { id: String, name: String, notes: String, items: Vec<String>, created: String, origin: bool }
struct Mix { list: String, name: String, frames: usize, plan: Value, created: String }

/// A date the players can read: required on playlists and albums, and never empty.
fn stamp(s: &str) -> String { if s.is_empty() { "1970-01-01T00:00:00Z".into() } else { s.into() } }

fn hash(s: &str) -> String {
  // FNV-1a, 64 bits: an album's or an artist's id from its name, the same every time.
  let mut h: u64 = 0xcbf29ce484222325;
  for b in s.bytes() { h ^= b as u64; h = h.wrapping_mul(0x100000001b3); }
  format!("{h:016x}")
}
fn suffix(name: &str) -> String { name.rsplit_once('.').map(|x| x.1.to_lowercase()).unwrap_or_default() }
fn year_of(s: &str) -> Option<i64> { s.get(..4).and_then(|y| y.parse().ok()).filter(|y| *y > 0) }
/// A name to sort by: lower case, without a leading "the ".
fn sort_key(s: &str) -> String { let l = s.trim().to_lowercase(); l.strip_prefix("the ").map(String::from).unwrap_or(l) }

impl Lib {
  fn sid(&self, id: &str) -> String { format!("t~{}~{}~{id}", self.p, self.c) }
  fn aid(&self, key: &str) -> String { format!("a~{}~{}~{key}", self.p, self.c) }
  fn rid(&self, key: &str) -> String { format!("r~{}~{}~{key}", self.p, self.c) }
  fn lid(&self, id: &str) -> String { format!("l~{}~{}~{id}", self.p, self.c) }
  fn mid(&self, id: &str) -> String { format!("m~{}~{}~{id}", self.p, self.c) }
  fn mixes_list(&self) -> String { format!("x~{}~{}~mixes", self.p, self.c) }
  fn starred(&self, id: &str) -> Option<&str> { self.favs.as_ref().filter(|f| f.1.contains(id)).map(|f| f.2.as_str()) }

  fn song(&self, s: &Song) -> Value {
    let a = &self.albums[s.album_ix];
    let (sid, aid, rid) = (self.sid(&s.id), self.aid(&a.key), self.rid(&a.artist_key));
    let mut m = Map::new();
    let mut put = |k: &str, v: Value| { m.insert(k.into(), v); };
    put("id", json!(sid)); put("parent", json!(aid)); put("isDir", json!(false)); put("title", json!(s.title)); put("album", json!(a.name));
    put("artist", json!(s.artist)); put("coverArt", json!(sid)); put("size", json!(s.size)); put("contentType", json!(s.typ)); put("suffix", json!(s.suffix));
    put("duration", json!(s.duration.round() as i64));
    if s.kbps > 0 { put("bitRate", json!(s.kbps)); } else if s.duration > 0.0 && s.size > 0 { put("bitRate", json!(((s.size as f64) * 8.0 / s.duration / 1000.0).round() as i64)); }
    if s.rate > 0 { put("samplingRate", json!(s.rate)); }
    if s.bits > 0 { put("bitDepth", json!(s.bits)); }
    if s.channels > 0 { put("channelCount", json!(s.channels)); }
    put("path", json!(s.path)); put("created", json!(s.added)); put("albumId", json!(aid)); put("artistId", json!(self.rid(&hash(&s.artist.to_lowercase()))));
    put("type", json!("music")); put("mediaType", json!("song")); put("isVideo", json!(false)); put("musicFolderId", json!(self.folder));
    if let Some(y) = s.year { put("year", json!(y)); }
    if !s.genre.is_empty() { put("genre", json!(s.genre)); put("genres", json!([{ "name": s.genre }])); }
    if let Some(r) = s.rating { put("userRating", json!(r.round() as i64)); }
    if let Some(at) = self.starred(&s.id) { put("starred", json!(at)); }
    if let Some(b) = s.bpm { put("bpm", json!(b.round() as i64)); }
    put("artists", json!([{ "id": self.rid(&hash(&s.artist.to_lowercase())), "name": s.artist }])); put("displayArtist", json!(s.artist));
    put("albumArtists", json!([{ "id": rid, "name": a.artist }])); put("displayAlbumArtist", json!(a.artist));
    Value::Object(m)
  }
  fn mix_song(&self, x: &Mix) -> Value {
    let (sid, aid, rid) = (self.mid(&x.list), self.aid("mixes"), self.rid("glue"));
    let secs = x.frames as f64 / glue_sets::MIX_RATE;
    json!({ "id": sid, "parent": aid, "isDir": false, "title": x.name, "album": MIXES, "artist": GLUE_ARTIST, "size": 44 + x.frames * 4, "contentType": "audio/wav",
      "suffix": "wav", "duration": secs.round() as i64, "bitRate": 1411, "created": x.created, "albumId": aid, "artistId": rid, "type": "music", "mediaType": "song",
      "isVideo": false, "musicFolderId": self.folder, "samplingRate": 44100, "bitDepth": 16, "channelCount": 2, "artists": [{ "id": rid, "name": GLUE_ARTIST }], "displayArtist": GLUE_ARTIST, "albumArtists": [{ "id": rid, "name": GLUE_ARTIST }], "displayAlbumArtist": GLUE_ARTIST })
  }
  fn album(&self, ix: usize) -> Value {
    let a = &self.albums[ix];
    let mut v = json!({ "id": self.aid(&a.key), "name": a.name, "title": a.name, "album": a.name, "artist": a.artist, "artistId": self.rid(&a.artist_key), "songCount": a.songs.len(),
      "duration": a.duration.round() as i64, "created": stamp(&a.added), "isDir": true, "parent": self.rid(&a.artist_key), "musicFolderId": self.folder,
      "artists": [{ "id": self.rid(&a.artist_key), "name": a.artist }], "displayArtist": a.artist, "isCompilation": false, "sortName": sort_key(&a.name) });
    if let Some(s) = a.songs.first() { v["coverArt"] = json!(self.sid(&self.songs[*s].id)); }
    if let Some(y) = a.year { v["year"] = json!(y); }
    if !a.genre.is_empty() { v["genre"] = json!(a.genre); v["genres"] = json!([{ "name": a.genre }]); }
    let rated: Vec<f64> = a.songs.iter().filter_map(|s| self.songs[*s].rating).collect();
    if !rated.is_empty() { v["userRating"] = json!((rated.iter().sum::<f64>() / rated.len() as f64).round() as i64); }
    v
  }
  fn mixes_album(&self) -> Value {
    let secs: f64 = self.mixes.iter().map(|x| x.frames as f64 / glue_sets::MIX_RATE).sum();
    let (aid, rid) = (self.aid("mixes"), self.rid("glue"));
    json!({ "id": aid, "name": MIXES, "title": MIXES, "album": MIXES, "artist": GLUE_ARTIST, "artistId": rid, "songCount": self.mixes.len(), "duration": secs.round() as i64,
      "created": stamp(&self.mixes.iter().map(|x| x.created.clone()).max().unwrap_or_default()), "isDir": true, "parent": rid, "musicFolderId": self.folder,
      "artists": [{ "id": rid, "name": GLUE_ARTIST }], "displayArtist": GLUE_ARTIST, "isCompilation": false, "sortName": "mixed sets" })
  }
  fn artist(&self, ix: usize) -> Value {
    let r = &self.artists[ix];
    let mut v = json!({ "id": self.rid(&r.key), "name": r.name, "albumCount": r.albums.len(), "sortName": sort_key(&r.name) });
    if let Some(a) = r.albums.first().and_then(|a| self.albums[*a].songs.first()) { v["coverArt"] = json!(self.sid(&self.songs[*a].id)); }
    v
  }
  fn glue_artist(&self) -> Value { json!({ "id": self.rid("glue"), "name": GLUE_ARTIST, "albumCount": 1, "sortName": "glue" }) }
  /// A playlist's songs here, with where each is in its items.
  fn entries(&self, l: &List) -> Vec<(usize, usize)> { l.items.iter().enumerate().filter_map(|(i, id)| self.by.get(id).map(|s| (i, *s))).collect() }
  fn playlist(&self, l: &List, user: &str) -> Value {
    let e = self.entries(l);
    let secs: f64 = e.iter().map(|(_, s)| self.songs[*s].duration).sum();
    let mut v = json!({ "id": self.lid(&l.id), "name": l.name, "owner": user, "public": false, "songCount": e.len(), "duration": secs.round() as i64, "created": stamp(&l.created), "changed": stamp(&l.created), "readonly": l.origin });
    if !l.notes.is_empty() { v["comment"] = json!(l.notes); }
    if let Some((_, s)) = e.first() { v["coverArt"] = json!(self.sid(&self.songs[*s].id)); }
    v
  }
  fn mixes_playlist(&self, user: &str) -> Value {
    let secs: f64 = self.mixes.iter().map(|x| x.frames as f64 / glue_sets::MIX_RATE).sum();
    let made = self.mixes.iter().map(|x| x.created.clone()).max().unwrap_or_default();
    json!({ "id": self.mixes_list(), "name": MIXES, "owner": user, "public": false, "songCount": self.mixes.len(), "duration": secs.round() as i64,
      "created": stamp(&made), "changed": stamp(&made), "readonly": true, "comment": "Your sets, mixed by GLUE Home as you play them." })
  }
}

/// An id's parts: what it is (t a song, a an album, r an artist, l a playlist, m a mixed set, x the mixes' playlist),
/// its collection, and the thing's own id.
fn parse(id: &str) -> Option<(char, &str, &str, &str)> {
  let mut it = id.splitn(4, '~');
  let k = it.next()?.chars().next()?;
  let (p, c, rest) = (it.next()?, it.next()?, it.next()?);
  (!p.is_empty() && !c.is_empty()).then_some((k, p, c, rest))
}

impl<H: Host> Engine<H> {
  // ---- the server ------------------------------------------------------------------------------------------------------
  /// Listening as the settings say: started, moved to another port, or closed (off, or GLUE Home stopped).
  pub fn subsonic_follow(self: &Arc<Self>) {
    let want = settings(&self.host.config()).map(|s| s.port);
    let said = {
      let mut cur = self.subsonic.cur.lock().unwrap();
      if cur.as_ref().map(|r| r.0) == want { return; }
      if let Some((old, s, thread)) = cur.take() {
        // Its requests' loop ended, then the server let go; its accept wakes by a connection to itself, which tiny_http
        // makes to 0.0.0.0 (refused on Windows): made here, so the port is free at once.
        s.unblock();
        let _ = thread.join();
        drop(s);
        let _ = std::net::TcpStream::connect_timeout(&std::net::SocketAddr::from(([127, 0, 0, 1], old)), std::time::Duration::from_millis(500));
      }
      *self.subsonic.error.lock().unwrap() = None;
      match want {
        None => None,
        Some(port) => match tiny_http::Server::http(("0.0.0.0", port)) {
          Ok(s) => {
            let s = Arc::new(s);
            let (me, s2) = (self.clone(), s.clone());
            let thread = std::thread::spawn(move || for req in s2.incoming_requests() { let me = me.clone(); std::thread::spawn(move || me.subsonic_http(req)); });
            *cur = Some((port, s, thread));
            Some(format!("Music players on your network can use GLUE (port {port})"))
          }
          Err(e) => { *self.subsonic.error.lock().unwrap() = Some(format!("Port {port} can’t be used ({e}): choose another.")); None }
        },
      }
    };
    if let Some(s) = said { self.event(&s); }
    self.report();
  }
  /// For GLUE Home's window: on, where, or why not.
  pub fn subsonic_json(&self) -> Value {
    let port = self.subsonic.cur.lock().unwrap().as_ref().map(|r| r.0);
    json!({ "port": port, "error": *self.subsonic.error.lock().unwrap(), "addresses": if port.is_some() { lan_addresses() } else { vec![] } })
  }

  /// The collections served, read again when the library changed.
  fn subsonic_libs(&self) -> Arc<Vec<Lib>> {
    let cfg = self.host.config();
    let (rev, served) = (self.rev(), cfg["serve"].to_string());
    if let Some((r, s, l)) = self.subsonic.libs.lock().unwrap().as_ref() { if *r == rev && *s == served { return l.clone(); } }
    let mut out = vec![];
    let lib = self.describe().unwrap_or(Value::Null);
    for pr in lib["profiles"].as_array().into_iter().flatten() { for co in pr["collections"].as_array().into_iter().flatten() {
      let (p, c) = (text(pr, "id"), text(co, "id"));
      if !crate::library::shared(&cfg, &p, &c) { continue; }
      if let Ok(l) = self.subsonic_read(&p, &c, out.len() + 1, &text(co, "name")) { out.push(l); }
    } }
    let out = Arc::new(out);
    *self.subsonic.libs.lock().unwrap() = Some((rev, served, out.clone()));
    out
  }
  fn subsonic_read(&self, p: &str, c: &str, folder: usize, name: &str) -> Result<Lib, String> {
    let s = self.store(p, c)?;
    let st = s.lock().unwrap();
    let mut l = Lib { p: p.into(), c: c.into(), folder, name: name.into(), songs: vec![], by: HashMap::new(), albums: vec![], album_by: HashMap::new(), artists: vec![], artist_by: HashMap::new(), lists: vec![], mixes: vec![], favs: None };
    for t in st.tracks.values() {
      if text(t, "status") != "linked" || truthy(t.get("remote")) { continue; }
      let id = text(t, "id");
      let file = text(t, "fileName");
      let title = Some(text(t, "title")).filter(|s| !s.trim().is_empty()).unwrap_or_else(|| file.rsplit_once('.').map(|x| x.0.to_string()).unwrap_or(file.clone()));
      let artist = Some(text(t, "artist")).filter(|s| !s.trim().is_empty()).unwrap_or_else(|| "[Unknown artist]".into()).trim().to_string();
      let album = Some(text(t, "album")).filter(|s| !s.trim().is_empty()).unwrap_or_else(|| "[No album]".into()).trim().to_string();
      let (akey, rkey) = (hash(&format!("{}\u{1}{}", artist.to_lowercase(), album.to_lowercase())), hash(&artist.to_lowercase()));
      let ai = *l.album_by.entry(akey.clone()).or_insert_with(|| { l.albums.push(Album { key: akey.clone(), name: album.clone(), artist: artist.clone(), artist_key: rkey.clone(), songs: vec![], year: None, genre: String::new(), added: String::new(), duration: 0.0 }); l.albums.len() - 1 });
      let ri = *l.artist_by.entry(rkey.clone()).or_insert_with(|| { l.artists.push(Artist { key: rkey.clone(), name: artist.clone(), albums: vec![] }); l.artists.len() - 1 });
      if !l.artists[ri].albums.contains(&ai) { l.artists[ri].albums.push(ai); }
      let a = st.analysis.get(&id);
      let bpm = t["prep"]["bpm"].as_f64().or_else(|| a.and_then(|a| a["bpm"].as_f64())).filter(|b| *b > 0.0);
      let song = Song {
        title, artist, album, genre: text(t, "genre").trim().to_string(), year: year_of(&text(t, "year")), duration: t["duration"].as_f64().unwrap_or(0.0).max(0.0),
        size: t["size"].as_f64().unwrap_or(0.0).max(0.0) as u64, suffix: suffix(&file), typ: Some(crate::answers::type_of(&file)).filter(|s| !s.is_empty()).unwrap_or("application/octet-stream").into(),
        rating: t["rating"].as_f64().filter(|r| *r > 0.0), added: text(t, "addedAt"), bpm, path: Some(text(t, "relPath")).filter(|s| !s.is_empty()).unwrap_or(file), album_ix: ai, id: id.clone(),
        rate: t["format"]["sampleRate"].as_f64().unwrap_or(0.0).max(0.0) as u64, bits: t["format"]["bits"].as_f64().unwrap_or(0.0).max(0.0) as u64,
        channels: t["format"]["channels"].as_f64().unwrap_or(0.0).max(0.0) as u64, kbps: t["format"]["bitrate"].as_f64().unwrap_or(0.0).max(0.0).round() as u64,
      };
      let alb = &mut l.albums[ai];
      alb.duration += song.duration;
      if song.year.is_some() && song.year > alb.year { alb.year = song.year; }
      if alb.genre.is_empty() { alb.genre = song.genre.clone(); }
      if song.added > alb.added { alb.added = song.added.clone(); }
      alb.songs.push(l.songs.len());
      l.by.insert(id, l.songs.len());
      l.songs.push(song);
    }
    // Playlists by their folders' names ("Gigs / Friday"); a DJ library's own are read only here.
    let path_of = |mut id: Option<String>, name: &str| -> String {
      let mut parts = vec![name.to_string()];
      let mut n = 0;
      while let Some(pid) = id.filter(|_| n < 20) { match st.lists.get(&pid) { Some(f) => { parts.push(text(f, "name")); id = f["parentId"].as_str().map(String::from); n += 1; } None => break } }
      parts.reverse();
      parts.join(" / ")
    };
    let mut lists: Vec<&Value> = st.lists.values().filter(|x| text(x, "kind") == "playlist" && x.get("discogs").is_none()).collect();
    lists.sort_by_key(|a| text(a, "name").to_lowercase());
    for x in lists {
      let id = text(x, "id");
      let items: Vec<String> = x["items"].as_array().into_iter().flatten().filter_map(|v| v.as_str().map(String::from)).collect();
      let name = path_of(x["parentId"].as_str().map(String::from), &text(x, "name"));
      if x["parentId"].is_null() && text(x, "name") == FAVOURITES { l.favs = Some((id.clone(), items.iter().cloned().collect(), text(x, "createdAt"))); }
      if let Some(plan) = x.get("set").filter(|s| s["items"].as_array().is_some_and(|i| !i.is_empty())) {
        if let Ok(sp) = serde_json::from_value::<glue_sets::SetPlan>(plan.clone()) {
          l.mixes.push(Mix { list: id.clone(), name: text(x, "name"), frames: glue_sets::Mixer::new(&sp).length, plan: plan.clone(), created: text(x, "createdAt") });
        }
      }
      l.lists.push(List { id, name, notes: text(x, "notes"), items, created: text(x, "createdAt"), origin: !x["origin"].is_null() && x.get("origin").is_some() });
    }
    Ok(l)
  }

  // ---- the API -----------------------------------------------------------------------------------------------------------
  /// A request (`name` as in `/rest/<name>.view`, its parameters): checked against the user and password, then answered.
  pub fn subsonic_call(self: &Arc<Self>, name: &str, q: &Params) -> Reply {
    let cfg = self.host.config();
    let Some(s) = settings(&cfg) else { return fail(0, "GLUE Home isn’t serving music players: switch it on in its settings.") };
    let name = name.trim_end_matches(".view");
    if name == "getOpenSubsonicExtensions" { return Reply::Ok(json!({ "openSubsonicExtensions": [{ "name": "formPost", "versions": [1] }] })); }
    if !authed(&s, q) { return fail(40, "Wrong username or password."); }
    let libs = self.subsonic_libs();
    let folder = arg(q, "musicFolderId").and_then(|f| f.parse::<usize>().ok());
    let mine: Vec<&Lib> = libs.iter().filter(|l| folder.is_none_or(|f| l.folder == f)).collect();
    let lib_of = |p: &str, c: &str| libs.iter().find(|l| l.p == p && l.c == c);
    let id = arg(q, "id").unwrap_or_default();
    let user = s.user.clone();
    match name {
      "ping" => Reply::Ok(json!({})),
      "getLicense" => Reply::Ok(json!({ "license": { "valid": true } })),
      "getMusicFolders" => Reply::Ok(json!({ "musicFolders": { "musicFolder": libs.iter().map(|l| json!({ "id": l.folder, "name": l.name })).collect::<Vec<_>>() } })),
      "getUser" => Reply::Ok(json!({ "user": { "username": user, "email": "", "scrobblingEnabled": false, "adminRole": false, "settingsRole": false, "downloadRole": true, "uploadRole": false,
        "playlistRole": true, "coverArtRole": true, "commentRole": false, "podcastRole": false, "streamRole": true, "jukeboxRole": false, "shareRole": false, "videoConversionRole": false,
        "folder": libs.iter().map(|l| l.folder).collect::<Vec<_>>() } })),
      "getScanStatus" | "startScan" => Reply::Ok(json!({ "scanStatus": { "scanning": false, "count": libs.iter().map(|l| l.songs.len() + l.mixes.len()).sum::<usize>() } })),
      "getArtists" | "getIndexes" => {
        let mut all: Vec<(String, Value)> = vec![];
        for l in &mine {
          for i in 0..l.artists.len() { all.push((sort_key(&l.artists[i].name), l.artist(i))); }
          if !l.mixes.is_empty() { all.push(("glue".into(), l.glue_artist())); }
        }
        all.sort_by(|a, b| a.0.cmp(&b.0));
        let mut index: Vec<(String, Vec<Value>)> = vec![];
        for (k, v) in all {
          let letter = k.chars().next().filter(|c| c.is_alphabetic()).map(|c| c.to_uppercase().to_string()).unwrap_or_else(|| "#".into());
          match index.last_mut() { Some((l, vs)) if *l == letter => vs.push(v), _ => index.push((letter, vec![v])) }
        }
        let index: Vec<Value> = index.into_iter().map(|(n, a)| json!({ "name": n, "artist": a })).collect();
        if name == "getArtists" { Reply::Ok(json!({ "artists": { "ignoredArticles": "The", "index": index } })) }
        else { Reply::Ok(json!({ "indexes": { "lastModified": self.rev(), "ignoredArticles": "The", "index": index } })) }
      }
      "getArtist" | "getMusicDirectory" | "getAlbum" => {
        let Some((k, p, c, rest)) = parse(&id) else { return missing("id") };
        let Some(l) = lib_of(p, c) else { return not_found() };
        let dir = name == "getMusicDirectory";
        match k {
          'r' if rest == "glue" && !l.mixes.is_empty() => {
            let a = l.mixes_album();
            if dir { Reply::Ok(json!({ "directory": { "id": id, "name": GLUE_ARTIST, "child": [a] } })) } else { let mut v = l.glue_artist(); v["album"] = json!([a]); Reply::Ok(json!({ "artist": v })) }
          }
          'r' => {
            let Some(ix) = l.artist_by.get(rest) else { return not_found() };
            let albums: Vec<Value> = l.artists[*ix].albums.iter().map(|a| l.album(*a)).collect();
            if dir { Reply::Ok(json!({ "directory": { "id": id, "name": l.artists[*ix].name, "child": albums } })) } else { let mut v = l.artist(*ix); v["album"] = json!(albums); Reply::Ok(json!({ "artist": v })) }
          }
          'a' if rest == "mixes" && !l.mixes.is_empty() => {
            let songs: Vec<Value> = l.mixes.iter().map(|x| l.mix_song(x)).collect();
            if dir { Reply::Ok(json!({ "directory": { "id": id, "name": MIXES, "parent": l.rid("glue"), "child": songs } })) } else { let mut v = l.mixes_album(); v["song"] = json!(songs); Reply::Ok(json!({ "album": v })) }
          }
          'a' => {
            let Some(ix) = l.album_by.get(rest) else { return not_found() };
            let songs: Vec<Value> = l.albums[*ix].songs.iter().map(|s| l.song(&l.songs[*s])).collect();
            if dir { Reply::Ok(json!({ "directory": { "id": id, "name": l.albums[*ix].name, "parent": l.rid(&l.albums[*ix].artist_key), "child": songs } })) } else { let mut v = l.album(*ix); v["song"] = json!(songs); Reply::Ok(json!({ "album": v })) }
          }
          _ => not_found(),
        }
      }
      "getSong" => match parse(&id) {
        Some(('t', p, c, rest)) => match lib_of(p, c).and_then(|l| l.by.get(rest).map(|s| l.song(&l.songs[*s]))) { Some(v) => Reply::Ok(json!({ "song": v })), None => not_found() },
        Some(('m', p, c, rest)) => match lib_of(p, c).and_then(|l| l.mixes.iter().find(|x| x.list == rest).map(|x| l.mix_song(x))) { Some(v) => Reply::Ok(json!({ "song": v })), None => not_found() },
        _ => not_found(),
      },
      "getAlbumList" | "getAlbumList2" => {
        let Some(kind) = arg(q, "type") else { return missing("type") };
        let (size, offset) = (num(q, "size", 10, 500), num(q, "offset", 0, usize::MAX));
// The sets' album among them (MIXED below).
        let mut all: Vec<(&Lib, usize)> = mine.iter().flat_map(|l| (0..l.albums.len()).chain((!l.mixes.is_empty()).then_some(MIXED)).map(move |i| (*l, i))).collect();
        let al = |x: &(&Lib, usize)| -> (String, String, Option<i64>, String, String) {
          if x.1 == MIXED { return (MIXES.to_lowercase(), "glue".into(), None, x.0.mixes.iter().map(|m| m.created.clone()).max().unwrap_or_default(), String::new()); }
          let a = &x.0.albums[x.1]; (a.name.to_lowercase(), sort_key(&a.artist), a.year, a.added.clone(), a.genre.to_lowercase())
        };
        let (from, to) = (arg(q, "fromYear").and_then(|y| y.parse::<i64>().ok()), arg(q, "toYear").and_then(|y| y.parse::<i64>().ok()));
        match kind.as_str() {
          "random" => shuffle(&mut all),
          "newest" => all.sort_by(|a, b| al(b).3.cmp(&al(a).3)),
          "alphabeticalByName" => all.sort_by_key(|a| al(a).0),
          "alphabeticalByArtist" => all.sort_by_key(|a| (al(a).1, al(a).0)),
          "highest" => {
            let avg = |x: &(&Lib, usize)| -> f64 { if x.1 == MIXED { return 0.0; } let r: Vec<f64> = x.0.albums[x.1].songs.iter().filter_map(|s| x.0.songs[*s].rating).collect(); if r.is_empty() { 0.0 } else { r.iter().sum::<f64>() / r.len() as f64 } };
            all.retain(|x| avg(x) > 0.0);
            all.sort_by(|a, b| avg(b).total_cmp(&avg(a)));
          }
          "starred" => all.retain(|x| x.1 != MIXED && x.0.albums[x.1].songs.iter().any(|s| x.0.starred(&x.0.songs[*s].id).is_some())),
          "byYear" => {
            let (Some(f), Some(t)) = (from, to) else { return missing("fromYear") };
            let (lo, hi) = (f.min(t), f.max(t));
            all.retain(|x| al(x).2.is_some_and(|y| y >= lo && y <= hi));
            all.sort_by_key(|x| al(x).2);
            if f > t { all.reverse(); }
          }
          "byGenre" => { let Some(g) = arg(q, "genre") else { return missing("genre") }; let g = g.to_lowercase(); all.retain(|x| al(x).4 == g); }
          // No plays counted in GLUE.
          "frequent" | "recent" => all.clear(),
          _ => return fail(0, "Unknown list type"),
        }
        let page: Vec<Value> = all.into_iter().skip(offset).take(size).map(|(l, i)| if i == MIXED { l.mixes_album() } else { l.album(i) }).collect();
        Reply::Ok(json!({ if name == "getAlbumList2" { "albumList2" } else { "albumList" }: { "album": page } }))
      }
      "getRandomSongs" => {
        let size = num(q, "size", 10, 500);
        let g = arg(q, "genre").map(|g| g.to_lowercase());
        let (from, to) = (arg(q, "fromYear").and_then(|y| y.parse::<i64>().ok()), arg(q, "toYear").and_then(|y| y.parse::<i64>().ok()));
        let mut all: Vec<(&Lib, usize)> = mine.iter().flat_map(|l| (0..l.songs.len()).map(move |i| (*l, i))).filter(|(l, i)| {
          let s = &l.songs[*i];
          g.as_ref().is_none_or(|g| s.genre.to_lowercase() == *g) && from.is_none_or(|f| s.year.is_some_and(|y| y >= f)) && to.is_none_or(|t| s.year.is_some_and(|y| y <= t))
        }).collect();
        shuffle(&mut all);
        Reply::Ok(json!({ "randomSongs": { "song": all.into_iter().take(size).map(|(l, i)| l.song(&l.songs[i])).collect::<Vec<_>>() } }))
      }
      "getSongsByGenre" => {
        let Some(g) = arg(q, "genre") else { return missing("genre") };
        let g = g.to_lowercase();
        let (count, offset) = (num(q, "count", 10, 500), num(q, "offset", 0, usize::MAX));
        let songs: Vec<Value> = mine.iter().flat_map(|l| l.songs.iter().filter(|s| s.genre.to_lowercase() == g).map(move |s| l.song(s))).skip(offset).take(count).collect();
        Reply::Ok(json!({ "songsByGenre": { "song": songs } }))
      }
      "getGenres" => {
        // Each genre: its name, its songs, its albums (by folder and album).
        type Genre = (String, usize, HashSet<(usize, usize)>);
        let mut g: Vec<Genre> = vec![];
        for l in libs.iter() { for s in &l.songs {
          if s.genre.is_empty() { continue; }
          let i = match g.iter().position(|x| x.0.eq_ignore_ascii_case(&s.genre)) { Some(i) => i, None => { g.push((s.genre.clone(), 0, HashSet::new())); g.len() - 1 } };
          g[i].1 += 1; g[i].2.insert((l.folder, s.album_ix));
        } }
        g.sort_by_key(|a| a.0.to_lowercase());
        Reply::Ok(json!({ "genres": { "genre": g.into_iter().map(|(n, s, a)| json!({ "value": n, "songCount": s, "albumCount": a.len() })).collect::<Vec<_>>() } }))
      }
      "search2" | "search3" => {
        let raw = arg(q, "query").unwrap_or_default();
        let words: Vec<String> = raw.trim().trim_matches('"').trim_end_matches('*').to_lowercase().split_whitespace().map(String::from).collect();
        let hit = |s: &str| { let s = s.to_lowercase(); words.iter().all(|w| s.contains(w.as_str())) };
        let n = |k: &str| num(q, k, 20, 500);
        let o = |k: &str| num(q, k, 0, usize::MAX);
        let artists: Vec<Value> = mine.iter().flat_map(|l| (0..l.artists.len()).filter(|i| hit(&l.artists[*i].name)).map(move |i| l.artist(i))).skip(o("artistOffset")).take(n("artistCount")).collect();
        let albums: Vec<Value> = mine.iter().flat_map(|l| (0..l.albums.len()).filter(|i| { let a = &l.albums[*i]; hit(&format!("{} {}", a.name, a.artist)) }).map(move |i| l.album(i))).skip(o("albumOffset")).take(n("albumCount")).collect();
        let mut songs: Vec<Value> = mine.iter().flat_map(|l| l.songs.iter().filter(|s| hit(&format!("{} {} {}", s.title, s.artist, s.album))).map(move |s| l.song(s))).collect();
        songs.extend(mine.iter().flat_map(|l| l.mixes.iter().filter(|x| hit(&format!("{} {MIXES} {GLUE_ARTIST}", x.name))).map(move |x| l.mix_song(x))));
        let songs: Vec<Value> = songs.into_iter().skip(o("songOffset")).take(n("songCount")).collect();
        Reply::Ok(json!({ if name == "search3" { "searchResult3" } else { "searchResult2" }: { "artist": artists, "album": albums, "song": songs } }))
      }
      "getPlaylists" => {
        let mut out = vec![];
        let many = libs.len() > 1;
        for l in libs.iter() {
          for x in &l.lists { let mut v = l.playlist(x, &user); if many { v["name"] = json!(format!("{} · {}", l.name, x.name)); } out.push(v); }
          if !l.mixes.is_empty() { out.push(l.mixes_playlist(&user)); }
        }
        Reply::Ok(json!({ "playlists": { "playlist": out } }))
      }
      "getPlaylist" => match parse(&id) {
        Some(('l', p, c, rest)) => {
          let Some(l) = lib_of(p, c) else { return not_found() };
          let Some(x) = l.lists.iter().find(|x| x.id == rest) else { return not_found() };
          let mut v = l.playlist(x, &user);
          v["entry"] = json!(l.entries(x).into_iter().map(|(_, s)| l.song(&l.songs[s])).collect::<Vec<_>>());
          Reply::Ok(json!({ "playlist": v }))
        }
        Some(('x', p, c, _)) => {
          let Some(l) = lib_of(p, c) else { return not_found() };
          let mut v = l.mixes_playlist(&user);
          v["entry"] = json!(l.mixes.iter().map(|x| l.mix_song(x)).collect::<Vec<_>>());
          Reply::Ok(json!({ "playlist": v }))
        }
        _ => not_found(),
      },
      "createPlaylist" | "updatePlaylist" | "deletePlaylist" => self.subsonic_playlist(name, q, &libs, &user),
      "getStarred" | "getStarred2" => {
        let songs: Vec<Value> = mine.iter().flat_map(|l| l.songs.iter().filter(|s| l.starred(&s.id).is_some()).map(move |s| l.song(s))).collect();
        Reply::Ok(json!({ if name == "getStarred2" { "starred2" } else { "starred" }: { "artist": [], "album": [], "song": songs } }))
      }
      "star" | "unstar" => {
        let ids: Vec<String> = args(q, "id");
        let mut by: HashMap<(String, String), Vec<String>> = HashMap::new();
        for i in &ids { if let Some(('t', p, c, rest)) = parse(i) { by.entry((p.into(), c.into())).or_default().push(rest.into()); } }
        for ((p, c), songs) in by {
          let Some(l) = lib_of(&p, &c) else { continue };
          if let Err(e) = self.subsonic_star(l, &songs, name == "star") { return fail(0, &e); }
        }
        Reply::Ok(json!({}))
      }
      "setRating" => {
        let Some(('t', p, c, rest)) = parse(&id) else { return not_found() };
        let Some(r) = arg(q, "rating").and_then(|r| r.parse::<f64>().ok()) else { return missing("rating") };
        let r = if r <= 0.0 { Value::Null } else { json!(r.min(5.0).round()) };
        match self.subsonic_edit_track(p, c, rest, |t| { t["rating"] = r.clone(); }) { Ok(()) => Reply::Ok(json!({})), Err(e) => fail(0, &e) }
      }
      // No plays counted, nothing kept of what plays where.
      "scrobble" | "savePlayQueue" | "createBookmark" | "deleteBookmark" => Reply::Ok(json!({})),
      "getNowPlaying" => Reply::Ok(json!({ "nowPlaying": {} })),
      "getArtistInfo" => Reply::Ok(json!({ "artistInfo": {} })),
      "getArtistInfo2" => Reply::Ok(json!({ "artistInfo2": {} })),
      "getAlbumInfo" | "getAlbumInfo2" => Reply::Ok(json!({ "albumInfo": {} })),
      "getSimilarSongs" => Reply::Ok(json!({ "similarSongs": {} })),
      "getSimilarSongs2" => Reply::Ok(json!({ "similarSongs2": {} })),
      "getTopSongs" => Reply::Ok(json!({ "topSongs": {} })),
      "getPodcasts" => Reply::Ok(json!({ "podcasts": {} })),
      "getNewestPodcasts" => Reply::Ok(json!({ "newestPodcasts": {} })),
      "getInternetRadioStations" => Reply::Ok(json!({ "internetRadioStations": {} })),
      "getBookmarks" => Reply::Ok(json!({ "bookmarks": {} })),
      "getPlayQueue" => Reply::Ok(json!({ "playQueue": {} })),
      "getShares" => Reply::Ok(json!({ "shares": {} })),
      "getLyrics" => Reply::Ok(json!({ "lyrics": {} })),
      "getLyricsBySongId" => Reply::Ok(json!({ "lyricsList": {} })),
      "getCoverArt" => {
        let px = if num(q, "size", 320, 10_000) <= 64 { 64 } else { 320 };
        let song = match parse(&id) {
          Some(('t', p, c, rest)) => lib_of(p, c).filter(|l| l.by.contains_key(rest)).map(|l| (l, rest.to_string())),
          Some(('a', p, c, rest)) => lib_of(p, c).and_then(|l| l.album_by.get(rest).and_then(|a| l.albums[*a].songs.first()).map(|s| (l, l.songs[*s].id.clone()))),
          Some(('r', p, c, rest)) => lib_of(p, c).and_then(|l| l.artist_by.get(rest).and_then(|r| l.artists[*r].albums.first()).and_then(|a| l.albums[*a].songs.first()).map(|s| (l, l.songs[*s].id.clone()))),
          Some(('l', p, c, rest)) => lib_of(p, c).and_then(|l| l.lists.iter().find(|x| x.id == rest).and_then(|x| l.entries(x).first().map(|(_, s)| (l, l.songs[*s].id.clone())))),
          _ => None,
        };
        let Some((l, t)) = song else { return not_found() };
        match self.cover_hash(&l.p, &l.c, &t, &cfg).ok().filter(|h| !h.is_empty()).and_then(|h| self.art(&h, px)) {
          Some(b) => Reply::Bytes { data: b, typ: "image/jpeg".into() },
          None => not_found(),
        }
      }
      "stream" | "download" => match parse(&id) {
        Some(('t', p, c, rest)) => {
          if lib_of(p, c).is_none_or(|l| !l.by.contains_key(rest)) { return not_found(); }
          match self.track_path(p, c, rest, &cfg) { Ok(f) => Reply::File { typ: Some(crate::answers::type_of(&f.name)).filter(|s| !s.is_empty()).unwrap_or("application/octet-stream").into(), path: f.path }, Err(e) => fail(70, &e) }
        }
        Some(('m', p, c, rest)) => {
          let Some(x) = lib_of(p, c).and_then(|l| l.mixes.iter().find(|x| x.list == rest)) else { return not_found() };
          match self.set_open(p, c, &x.plan) {
            Ok(r) => {
              let (set, length) = (text(&r, "id"), r["length"].as_u64().unwrap_or(0) as usize);
              if r["missing"].as_array().map_or(0, |m| m.len()) >= x.plan["items"].as_array().map_or(0, |i| i.len()) { self.set_close(&set); return fail(70, "None of that set’s songs is on this computer."); }
              let from = (arg(q, "timeOffset").and_then(|t| t.parse::<f64>().ok()).unwrap_or(0.0).max(0.0) * glue_sets::MIX_RATE) as usize;
              Reply::Mix { set, length, from: from.min(length) }
            }
            Err(e) => fail(0, &e),
          }
        }
        _ => not_found(),
      },
      _ => fail(0, &format!("GLUE doesn’t answer {name}")),
    }
  }

  /// A song of a collection changed by `f`, saved as a GLUE tab's edit is.
  fn subsonic_edit_track(&self, p: &str, c: &str, id: &str, f: impl Fn(&mut Value)) -> Result<(), String> {
    let was = { let s = self.store(p, c)?; let st = s.lock().unwrap(); st.tracks.get(id).cloned().ok_or("Not found")? };
    let mut t = was.clone();
    f(&mut t);
    if t == was { return Ok(()); }
    self.edit(p, c, &[json!({ "m": "tracks", "ts": [t], "was": [was] })]).map(|_| ())
  }
  /// Songs added to the favourites' playlist (made when there's none) or taken off it.
  fn subsonic_star(&self, l: &Lib, songs: &[String], on: bool) -> Result<(), String> {
    let (p, c) = (&l.p, &l.c);
    let list = {
      let s = self.store(p, c)?;
      let st = s.lock().unwrap();
      let fav = l.favs.as_ref().and_then(|f| st.lists.get(&f.0)).cloned();
      match fav {
        Some(x) => x,
        None if on => {
          let top = st.lists.values().filter(|x| x["parentId"].is_null() && x.get("discogs").is_none()).count();
          json!({ "schemaVersion": 1, "id": glue_store::store::random_id(), "kind": "playlist", "name": FAVOURITES, "parentId": null, "position": top, "notes": "Songs starred in your music players (Music Assistant, Subsonic apps).", "items": [], "origin": null, "createdAt": crate::now().1 })
        }
        None => return Ok(()),
      }
    };
    let mut items: Vec<String> = list["items"].as_array().into_iter().flatten().filter_map(|v| v.as_str().map(String::from)).collect();
    let before = items.clone();
    if on { for s in songs { if !items.contains(s) && l.by.contains_key(s) { items.push(s.clone()); } } } else { items.retain(|i| !songs.contains(i)); }
    if items == before && l.favs.is_some() { return Ok(()); }
    let mut list = list;
    list["items"] = json!(items);
    self.edit(p, c, &[json!({ "m": "list", "l": list })]).map(|_| ())
  }
  /// createPlaylist, updatePlaylist, deletePlaylist: GLUE's own playlists only (a DJ library's are changed in it).
  fn subsonic_playlist(&self, name: &str, q: &Params, libs: &[Lib], user: &str) -> Reply {
    let lib_of = |p: &str, c: &str| libs.iter().find(|l| l.p == p && l.c == c);
    let pid = arg(q, "playlistId").or_else(|| if name == "deletePlaylist" { arg(q, "id") } else { None });
    let existing = match pid.as_deref().map(parse) {
      Some(Some(('l', p, c, rest))) => match lib_of(p, c).and_then(|l| l.lists.iter().find(|x| x.id == rest).map(|x| (l, x))) { Some(x) => Some(x), None => return not_found() },
      Some(_) => return fail(50, "That playlist can’t be changed."),
      None => None,
    };
    if let Some((_, x)) = existing { if x.origin { return fail(50, "That playlist comes from a DJ library: change it there."); } }
    let songs = |k: &str| -> Vec<(String, String, String)> { args(q, k).iter().filter_map(|i| parse(i).filter(|x| x.0 == 't').map(|x| (x.1.to_string(), x.2.to_string(), x.3.to_string()))).collect() };
    let read = |l: &Lib, id: &str| -> Result<Value, String> { let s = self.store(&l.p, &l.c)?; let st = s.lock().unwrap(); st.lists.get(id).cloned().ok_or_else(|| "Not found".to_string()) };
    match (name, existing) {
      ("deletePlaylist", Some((l, x))) => match self.edit(&l.p, &l.c, &[json!({ "m": "deleteList", "id": x.id })]) { Ok(_) => Reply::Ok(json!({})), Err(e) => fail(0, &e) },
      ("deletePlaylist", None) => missing("id"),
      ("createPlaylist", Some((l, x))) => {
        // With an id: its songs replaced.
        let add: Vec<String> = songs("songId").into_iter().filter(|s| s.0 == l.p && s.1 == l.c).map(|s| s.2).collect();
        let mut v = match read(l, &x.id) { Ok(v) => v, Err(e) => return fail(70, &e) };
        // A player sends the songs it lists (this computer's): another computer's songs of the playlist stay in it.
        let mut add = add;
        add.extend(v["items"].as_array().into_iter().flatten().filter_map(|i| i.as_str()).filter(|i| !l.by.contains_key(*i)).map(String::from));
        v["items"] = json!(add);
        match self.edit(&l.p, &l.c, &[json!({ "m": "list", "l": v })]) { Ok(_) => self.subsonic_after(&l.p, &l.c, &x.id, user), Err(e) => fail(0, &e) }
      }
      ("createPlaylist", None) => {
        let Some(n) = arg(q, "name").filter(|n| !n.trim().is_empty()) else { return missing("name") };
        let add = songs("songId");
        // In the songs' collection (the first served one when it has none).
        let Some(l) = add.first().and_then(|s| lib_of(&s.0, &s.1)).or(libs.first()) else { return fail(70, "No collection is served.") };
        let items: Vec<String> = add.into_iter().filter(|s| s.0 == l.p && s.1 == l.c).map(|s| s.2).collect();
        let top = match self.store(&l.p, &l.c) { Ok(s) => s.lock().unwrap().lists.values().filter(|x| x["parentId"].is_null() && x.get("discogs").is_none()).count(), Err(e) => return fail(0, &e) };
        let id = glue_store::store::random_id();
        let v = json!({ "schemaVersion": 1, "id": id, "kind": "playlist", "name": n.trim(), "parentId": null, "position": top, "notes": "", "items": items, "origin": null, "createdAt": crate::now().1 });
        match self.edit(&l.p, &l.c, &[json!({ "m": "list", "l": v })]) { Ok(_) => self.subsonic_after(&l.p, &l.c, &id, user), Err(e) => fail(0, &e) }
      }
      ("updatePlaylist", Some((l, x))) => {
        let mut v = match read(l, &x.id) { Ok(v) => v, Err(e) => return fail(70, &e) };
        let mut items: Vec<String> = v["items"].as_array().into_iter().flatten().filter_map(|i| i.as_str().map(String::from)).collect();
        // The positions asked to go are of the entries as listed (this computer's songs only).
        let listed = l.entries(x);
        let mut gone: Vec<usize> = args(q, "songIndexToRemove").iter().filter_map(|i| i.parse::<usize>().ok()).filter_map(|i| listed.get(i).map(|e| e.0)).collect();
        gone.sort_unstable(); gone.dedup();
        for i in gone.into_iter().rev() { if i < items.len() { items.remove(i); } }
        items.extend(songs("songIdToAdd").into_iter().filter(|s| s.0 == l.p && s.1 == l.c).map(|s| s.2));
        v["items"] = json!(items);
        if let Some(n) = arg(q, "name").filter(|n| !n.trim().is_empty()) { v["name"] = json!(n.trim()); }
        if let Some(cm) = arg(q, "comment") { v["notes"] = json!(cm); }
        match self.edit(&l.p, &l.c, &[json!({ "m": "list", "l": v })]) { Ok(_) => Reply::Ok(json!({})), Err(e) => fail(0, &e) }
      }
      _ => missing("playlistId"),
    }
  }
  fn subsonic_after(&self, p: &str, c: &str, id: &str, user: &str) -> Reply {
    let libs = self.subsonic_libs();
    match libs.iter().find(|l| l.p == p && l.c == c).and_then(|l| l.lists.iter().find(|x| x.id == id).map(|x| { let mut v = l.playlist(x, user); v["entry"] = json!(l.entries(x).into_iter().map(|(_, s)| l.song(&l.songs[s])).collect::<Vec<_>>()); v })) {
      Some(v) => Reply::Ok(json!({ "playlist": v })),
      None => Reply::Ok(json!({})),
    }
  }

  // ---- HTTP ------------------------------------------------------------------------------------------------------------
  fn subsonic_http(self: &Arc<Self>, mut req: tiny_http::Request) {
    let url = req.url().to_string();
    let path = url.split('?').next().unwrap_or("").to_string();
    let mut q = query(url.split_once('?').map(|x| x.1).unwrap_or(""));
    if req.method() == &tiny_http::Method::Post {
      let mut body = String::new();
      if req.as_reader().take(1 << 20).read_to_string(&mut body).is_ok() { q.extend(query(&body)); }
    }
    let name = path.trim_start_matches('/').trim_start_matches("rest/").to_string();
    let range = req.headers().iter().find(|h| h.field.equiv("Range")).map(|h| h.value.as_str().to_string());
    let cors = header("Access-Control-Allow-Origin", "*");
    if req.method() == &tiny_http::Method::Options {
      let r = tiny_http::Response::empty(204).with_header(cors).with_header(header("Access-Control-Allow-Headers", "*")).with_header(header("Access-Control-Allow-Methods", "GET, POST, OPTIONS"));
      let _ = req.respond(r);
      return;
    }
    let t0 = std::time::Instant::now();
    let reply = self.subsonic_call(&name, &q);
    let what = format!("player {}", name.trim_end_matches(".view"));
    match reply {
      Reply::File { path, typ } => { self.played(); send_file(req, &path, &typ, range.as_deref(), cors); }
      Reply::Bytes { data, typ } => { let n = data.len(); let _ = req.respond(tiny_http::Response::from_data(data).with_header(header("Content-Type", &typ)).with_header(cors)); self.served(&what, t0.elapsed().as_secs_f64() * 1000.0, n as u64); }
      Reply::Mix { set, length, from } => { self.played(); self.send_mix(req, &set, length, from, range.as_deref(), cors); }
      r => {
        let (f, cb) = (arg(&q, "f").unwrap_or_default(), arg(&q, "callback").unwrap_or_default());
        let body = envelope(r, &self.host.version());
        let (text, typ) = match f.as_str() {
          "json" => (body.to_string(), "application/json; charset=utf-8"),
          "jsonp" if !cb.is_empty() && cb.chars().all(|c| c.is_alphanumeric() || c == '_' || c == '.') => (format!("{cb}({body});"), "application/javascript; charset=utf-8"),
          _ => (xml(&body["subsonic-response"]), "text/xml; charset=utf-8"),
        };
        let n = text.len();
        let _ = req.respond(tiny_http::Response::from_string(text).with_header(header("Content-Type", typ)).with_header(cors));
        self.served(&what, t0.elapsed().as_secs_f64() * 1000.0, n as u64);
      }
    }
  }

  /// A set's mix as 16-bit WAV, rendered as it's read; from a byte (a player seeking) or a frame (`timeOffset`).
  fn send_mix(self: &Arc<Self>, req: tiny_http::Request, set: &str, length: usize, from: usize, range: Option<&str>, cors: tiny_http::Header) {
    let frames = length - from;
    let head = wav_header(frames);
    let total = head.len() + frames * 4;
    let start = range.and_then(|r| r.strip_prefix("bytes=")).and_then(|r| r.split('-').next()).and_then(|a| a.parse::<usize>().ok()).map(|s| s.min(total.saturating_sub(1)));
    let at = start.unwrap_or(0);
    let pcm_at = at.saturating_sub(head.len());
    let stream = match self.set_stream(set, from + pcm_at / 4) { Ok(s) => s, Err(_) => { let _ = req.respond(tiny_http::Response::empty(404)); return; } };
    let mut body = std::io::Cursor::new(head[at.min(head.len())..].to_vec()).chain(Wav16 { inner: stream, buf: vec![], carry: vec![], at: 0, _close: Closer { e: self.clone(), set: set.to_string() } });
    let skip = (pcm_at % 4) as u64;
    if skip > 0 && at >= 44 { let _ = std::io::copy(&mut (&mut body).take(skip), &mut std::io::sink()); }
    let n = total - at;
    let mut headers = vec![header("Content-Type", "audio/wav"), header("Accept-Ranges", "bytes"), cors];
    if start.is_some() { headers.push(header("Content-Range", &format!("bytes {at}-{}/{total}", total - 1))); }
    let _ = req.respond(tiny_http::Response::new(tiny_http::StatusCode(if start.is_some() { 206 } else { 200 }), headers, body, Some(n), None));
  }
}

/// The set's session let go when its stream ends or the player goes.
struct Closer<H: Host> { e: Arc<Engine<H>>, set: String }
impl<H: Host> Drop for Closer<H> { fn drop(&mut self) { self.e.set_close(&self.set); } }
/// The mix (stereo f32, little-endian) as 16-bit samples.
struct Wav16<R: Read, H: Host> { inner: R, buf: Vec<u8>, carry: Vec<u8>, at: usize, _close: Closer<H> }
impl<R: Read, H: Host> Read for Wav16<R, H> {
  fn read(&mut self, out: &mut [u8]) -> std::io::Result<usize> {
    while self.at >= self.buf.len() {
      let mut raw = vec![0u8; 1 << 15];
      let k = self.inner.read(&mut raw)?;
      if k == 0 { return Ok(0); }
      self.carry.extend_from_slice(&raw[..k]);
      let whole = self.carry.len() / 4 * 4;
      self.buf = self.carry[..whole].as_chunks::<4>().0.iter().flat_map(|b| (((f32::from_le_bytes(*b) as f64).clamp(-1.0, 1.0) * 32767.0).round() as i16).to_le_bytes()).collect();
      self.carry.drain(..whole);
      self.at = 0;
    }
    let k = out.len().min(self.buf.len() - self.at);
    out[..k].copy_from_slice(&self.buf[self.at..self.at + k]);
    self.at += k;
    Ok(k)
  }
}
fn wav_header(frames: usize) -> Vec<u8> {
  let data = (frames * 4).min(u32::MAX as usize - 36) as u32;
  let rate = glue_sets::MIX_RATE as u32;
  let mut h = Vec::with_capacity(44);
  h.extend_from_slice(b"RIFF"); h.extend_from_slice(&(36 + data).to_le_bytes()); h.extend_from_slice(b"WAVEfmt ");
  h.extend_from_slice(&16u32.to_le_bytes()); h.extend_from_slice(&1u16.to_le_bytes()); h.extend_from_slice(&2u16.to_le_bytes());
  h.extend_from_slice(&rate.to_le_bytes()); h.extend_from_slice(&(rate * 4).to_le_bytes()); h.extend_from_slice(&4u16.to_le_bytes()); h.extend_from_slice(&16u16.to_le_bytes());
  h.extend_from_slice(b"data"); h.extend_from_slice(&data.to_le_bytes());
  h
}

/// A song's file, whole or the byte range asked for.
fn send_file(req: tiny_http::Request, path: &str, typ: &str, range: Option<&str>, cors: tiny_http::Header) {
  use std::io::{Seek, SeekFrom};
  let Ok(mut f) = std::fs::File::open(path) else { let _ = req.respond(tiny_http::Response::empty(404)); return };
  let len = f.metadata().map(|m| m.len()).unwrap_or(0);
  let (mut start, mut end, mut partial) = (0u64, len.saturating_sub(1), false);
  if let Some(r) = range.and_then(|r| r.strip_prefix("bytes=")) {
    let (a, b) = r.split_once('-').unwrap_or((r, ""));
    if let Ok(a) = a.parse::<u64>() { start = a.min(len.saturating_sub(1)); if let Ok(b) = b.parse::<u64>() { end = b.min(len.saturating_sub(1)); } partial = true; }
    else if let Ok(n) = b.parse::<u64>() { start = len.saturating_sub(n); partial = true; }
  }
  let count = if len == 0 { 0 } else { end.saturating_sub(start) + 1 };
  let _ = f.seek(SeekFrom::Start(start));
  let mut headers = vec![header("Content-Type", typ), header("Accept-Ranges", "bytes"), cors];
  if partial { headers.push(header("Content-Range", &format!("bytes {start}-{end}/{len}"))); }
  let _ = req.respond(tiny_http::Response::new(tiny_http::StatusCode(if partial { 206 } else { 200 }), headers, std::io::BufReader::with_capacity(1 << 20, f).take(count), Some(count as usize), None));
}

fn header(k: &str, v: &str) -> tiny_http::Header { tiny_http::Header::from_bytes(k.as_bytes(), v.as_bytes()).unwrap() }

/// The user and password, as a token (md5 of the password and a salt), the password itself, or it hex-encoded (`enc:`).
fn authed(s: &Settings, q: &Params) -> bool {
  if !arg(q, "u").is_some_and(|u| u.trim().eq_ignore_ascii_case(&s.user)) { return false; }
  if let (Some(t), Some(salt)) = (arg(q, "t"), arg(q, "s")) {
    let want: String = Md5::digest(format!("{}{salt}", s.password).as_bytes()).iter().map(|b| format!("{b:02x}")).collect();
    return t.eq_ignore_ascii_case(&want);
  }
  match arg(q, "p") {
    Some(p) => match p.strip_prefix("enc:") {
      Some(h) => (0..h.len()).step_by(2).map(|i| h.get(i..i + 2).and_then(|x| u8::from_str_radix(x, 16).ok())).collect::<Option<Vec<u8>>>().is_some_and(|b| b == s.password.as_bytes()),
      None => p == s.password,
    },
    None => false,
  }
}

/// The answer as Subsonic writes it.
pub fn envelope(r: Reply, version: &str) -> Value {
  let mut m = Map::new();
  match r {
    Reply::Fail(code, message) => { m.insert("status".into(), json!("failed")); m.insert("version".into(), json!(API)); m.insert("error".into(), json!({ "code": code, "message": message })); }
    Reply::Ok(v) => { m.insert("status".into(), json!("ok")); m.insert("version".into(), json!(API)); if let Value::Object(o) = v { m.extend(o); } }
    _ => { m.insert("status".into(), json!("ok")); m.insert("version".into(), json!(API)); }
  }
  m.insert("type".into(), json!("glue")); m.insert("serverVersion".into(), json!(version)); m.insert("openSubsonic".into(), json!(true));
  json!({ "subsonic-response": m })
}

/// The same answer in XML (Subsonic's own form): an object's plain values are attributes, its objects and lists child
/// elements, `value` the text.
pub fn xml(v: &Value) -> String {
  let mut out = String::from("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
  element(&mut out, "subsonic-response", v, true);
  out
}
fn element(out: &mut String, name: &str, v: &Value, root: bool) {
  out.push('<'); out.push_str(name);
  if root { out.push_str(" xmlns=\"http://subsonic.org/restapi\""); }
  let Value::Object(m) = v else { out.push('>'); out.push_str(&escape(&plain(v))); out.push_str("</"); out.push_str(name); out.push('>'); return };
  for (k, x) in m { if k != "value" && !x.is_object() && !x.is_array() && !x.is_null() { out.push_str(&format!(" {k}=\"{}\"", escape(&plain(x)))); } }
  let kids: Vec<(&String, &Value)> = m.iter().filter(|(k, x)| x.is_object() || x.is_array() || (*k == "value" && !x.is_null())).collect();
  if kids.is_empty() { out.push_str("/>"); return; }
  out.push('>');
  for (k, x) in kids {
    match x {
      Value::Array(a) => for i in a { element(out, k, i, false); },
      Value::Object(_) => element(out, k, x, false),
      _ => out.push_str(&escape(&plain(x))),
    }
  }
  out.push_str("</"); out.push_str(name); out.push('>');
}
fn plain(v: &Value) -> String { match v { Value::String(s) => s.clone(), x => x.to_string() } }
fn escape(s: &str) -> String { s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;") }

fn query(q: &str) -> Params {
  q.split('&').filter(|s| !s.is_empty()).map(|kv| { let (k, v) = kv.split_once('=').unwrap_or((kv, "")); (decode(k), decode(v)) }).collect()
}
fn decode(s: &str) -> String {
  let b = s.as_bytes();
  let mut out = Vec::with_capacity(b.len());
  let mut i = 0;
  while i < b.len() {
    match b[i] {
      b'+' => out.push(b' '),
      b'%' if i + 2 < b.len() => match std::str::from_utf8(&b[i + 1..i + 3]).ok().and_then(|h| u8::from_str_radix(h, 16).ok()) { Some(v) => { out.push(v); i += 2; } None => out.push(b'%') },
      c => out.push(c),
    }
    i += 1;
  }
  String::from_utf8_lossy(&out).into_owned()
}
fn shuffle<T>(v: &mut [T]) {
  let mut x = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_nanos() as u64).unwrap_or(1) | 1;
  for i in (1..v.len()).rev() { x ^= x << 13; x ^= x >> 7; x ^= x << 17; v.swap(i, (x % (i as u64 + 1)) as usize); }
}
/// This computer's address on its network (what to type into the player), found without sending anything.
fn lan_addresses() -> Vec<String> {
  let Ok(s) = std::net::UdpSocket::bind("0.0.0.0:0") else { return vec![] };
  if s.connect("192.0.2.1:9").is_err() { return vec![]; }
  s.local_addr().ok().map(|a| a.ip()).filter(|ip| !ip.is_loopback() && !ip.is_unspecified()).map(|ip| vec![ip.to_string()]).unwrap_or_default()
}

#[cfg(test)]
mod tests {
  use super::*;
  #[test]
  fn tokens_passwords_and_xml() {
    let s = Settings { port: 4040, user: "dj".into(), password: "sesame".into() };
    let p = |v: &[(&str, &str)]| -> Params { v.iter().map(|(a, b)| (a.to_string(), b.to_string())).collect() };
    // The Subsonic docs' example: md5("sesame" + "c19b2d") = 26719a1196d2a940705a59634eb18eab.
    assert!(authed(&s, &p(&[("u", "dj"), ("t", "26719a1196d2a940705a59634eb18eab"), ("s", "c19b2d")])));
    assert!(!authed(&s, &p(&[("u", "dj"), ("t", "26719a1196d2a940705a59634eb18eac"), ("s", "c19b2d")])));
    assert!(authed(&s, &p(&[("u", "DJ"), ("p", "sesame")])));
    assert!(authed(&s, &p(&[("u", "dj"), ("p", "enc:736573616d65")])));
    assert!(!authed(&s, &p(&[("u", "other"), ("p", "sesame")])));
    assert!(!authed(&s, &p(&[("u", "dj")])));
    let body = envelope(Reply::Ok(json!({ "genres": { "genre": [{ "value": "House & Garage", "songCount": 2 }] } })), "0.88.0");
    assert_eq!(xml(&body["subsonic-response"]), "<?xml version=\"1.0\" encoding=\"UTF-8\"?><subsonic-response xmlns=\"http://subsonic.org/restapi\" status=\"ok\" version=\"1.16.1\" type=\"glue\" serverVersion=\"0.88.0\" openSubsonic=\"true\"><genres><genre songCount=\"2\">House &amp; Garage</genre></genres></subsonic-response>");
    assert_eq!(query("a=1+2&b=%41%2"), vec![("a".to_string(), "1 2".to_string()), ("b".to_string(), "A%2".to_string())]);
    assert_eq!(parse("t~p1~c1~ab1"), Some(('t', "p1", "c1", "ab1")));
    assert_eq!(wav_header(10).len(), 44);
  }
}
