//! GLUE as a music server for players on the home network (subsonic.rs, ADR 0215): the OpenSubsonic API over a GLUE
//! folder on disk with real songs, answered directly and over HTTP as Music Assistant asks.
use glue_engine::subsonic::{Params, Reply};
use glue_engine::{Engine, Host};
use serde_json::{json, Value};
use std::io::{Read, Write};
use std::path::PathBuf;
use std::sync::{Arc, Mutex};

#[derive(Default)]
struct Seen { config: Value, incoming: PathBuf }
#[derive(Clone, Default)]
struct H(Arc<Mutex<Seen>>);
impl Host for H {
  fn lease_held(&self) -> bool { false }
  fn config(&self) -> Value { self.0.lock().unwrap().config.clone() }
  fn patch_config(&self, f: &dyn Fn(&Value) -> Option<Value>) -> Option<Value> {
    let mut g = self.0.lock().unwrap();
    let patch = f(&g.config)?;
    for (k, v) in patch.as_object()? { g.config[k] = v.clone(); }
    Some(g.config.clone())
  }
  fn incoming_dir(&self) -> PathBuf { self.0.lock().unwrap().incoming.clone() }
  fn version(&self) -> String { "0.88.0".into() }
}

fn temp(name: &str) -> PathBuf {
  let d = std::env::temp_dir().join(format!("glue-subsonic-{name}-{}", std::process::id()));
  let _ = std::fs::remove_dir_all(&d);
  std::fs::create_dir_all(&d).unwrap();
  d
}
fn put(d: &std::path::Path, rel: &str, v: Value) { let p = d.join(rel); std::fs::create_dir_all(p.parent().unwrap()).unwrap(); std::fs::write(p, v.to_string()).unwrap(); }
const C: &str = "profiles/p1/collections/c1";
fn free_port() -> u16 { std::net::TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port() }

/// Two songs of one album, one of another artist, one of another computer; a playlist made into a set; a DJ library's.
fn setup(name: &str, port: u16) -> (Arc<Engine<H>>, H, PathBuf) {
  let (glue, cache, music, incoming) = (temp(name), temp(&format!("{name}-cache")), temp(&format!("{name}-music")), temp(&format!("{name}-in")));
  put(&glue, "mco.json", json!({ "schemaVersion": 1, "profiles": [{ "id": "p1", "name": "DJ" }] }));
  put(&glue, "profiles/p1/profile.json", json!({ "schemaVersion": 1, "id": "p1", "name": "DJ", "color": "#fff", "collections": [{ "id": "c1", "name": "Main" }] }));
  put(&glue, &format!("{C}/collection.json"), json!({ "schemaVersion": 1, "id": "c1", "name": "Main", "roots": [{ "id": "r1", "name": "Music" }] }));
  let song = |id: &str, file: &str, title: &str, artist: &str, album: &str, extra: Value| {
    let mut t = json!({ "id": id, "fileName": file, "status": "linked", "rootId": "r1", "relPath": file, "size": 1000, "mtime": 5, "title": title, "artist": artist, "album": album,
      "genre": "House", "year": "2021", "duration": 4.0, "addedAt": "2026-12-01T10:00:00.000Z", "sources": [] });
    for (k, v) in extra.as_object().unwrap() { t[k] = v.clone(); }
    t
  };
  put(&glue, &format!("{C}/tracks/ab.json"), json!({ "schemaVersion": 1, "items": {
    "ab1": song("ab1", "a.mp3", "Alpha", "The Hosts", "Night", json!({ "rating": 4 })),
    "ab2": song("ab2", "b.flac", "Beta", "The Hosts", "Night", json!({})),
    "ab3": song("ab3", "c.mp3", "Gamma", "Other", "", json!({ "genre": "Techno" })),
    "ab4": song("ab4", "d.mp3", "Far", "Away", "Elsewhere", json!({ "remote": { "device": "x", "name": "Laptop" } })) } }));
  let plan = json!({ "tempo": { "mode": "songs" }, "items": [{ "id": "ab1", "deck": 0, "bpm": 120, "beat0": 0, "in": 0, "start": 0, "beats": 4, "keyLock": false }] });
  put(&glue, &format!("{C}/lists/l1.json"), json!({ "schemaVersion": 1, "id": "l1", "kind": "playlist", "name": "Friday", "parentId": "f1", "position": 0, "notes": "", "items": ["ab2", "ab1", "ab4"], "origin": null, "createdAt": "2026-12-02T10:00:00.000Z", "set": plan }));
  put(&glue, &format!("{C}/lists/f1.json"), json!({ "schemaVersion": 1, "id": "f1", "kind": "folder", "name": "Gigs", "parentId": null, "position": 0, "notes": "", "items": [], "origin": null, "createdAt": "2026-12-02T10:00:00.000Z" }));
  put(&glue, &format!("{C}/lists/l2.json"), json!({ "schemaVersion": 1, "id": "l2", "kind": "playlist", "name": "From rekordbox", "parentId": null, "position": 1, "notes": "", "items": ["ab3"], "origin": { "sourceId": "s1", "externalId": "9" }, "createdAt": "2026-12-02T10:00:00.000Z" }));
  let fx = |f: &str| std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../tests/fixtures").join(f);
  std::fs::copy(fx("mp3-cover.mp3"), music.join("a.mp3")).unwrap();
  std::fs::copy(fx("flac-cover.flac"), music.join("b.flac")).unwrap();
  std::fs::copy(fx("mp3-cover.mp3"), music.join("c.mp3")).unwrap();
  let h = H::default();
  { let mut g = h.0.lock().unwrap(); g.config = json!({ "glue": glue.to_string_lossy(), "folders": { "r1": music.to_string_lossy() }, "subsonic": { "on": true, "port": port, "user": "dj", "password": "sesame" } }); g.incoming = incoming.clone(); }
  (Engine::new(glue.clone(), cache, h.clone()), h, glue)
}
fn ask(e: &Arc<Engine<H>>, name: &str, extra: &[(&str, &str)]) -> Reply {
  let mut q: Params = vec![("u".into(), "dj".into()), ("p".into(), "sesame".into()), ("f".into(), "json".into())];
  q.extend(extra.iter().map(|(a, b)| (a.to_string(), b.to_string())));
  e.subsonic_call(name, &q)
}
fn ok(r: Reply) -> Value { match r { Reply::Ok(v) => v, x => panic!("not ok: {x:?}") } }
fn titles(v: &Value) -> Vec<String> { v.as_array().unwrap().iter().map(|s| s["title"].as_str().unwrap().to_string()).collect() }

#[test]
fn the_library_browsed_as_artists_albums_songs_and_playlists() {
  let (e, _h, _) = setup("browse", free_port());
  assert_eq!(ok(ask(&e, "getMusicFolders", &[]))["musicFolders"]["musicFolder"], json!([{ "id": 1, "name": "Main" }]));
  // Artists by letter, "The" set aside; the set's own artist (GLUE) with them.
  let idx = ok(ask(&e, "getArtists", &[]))["artists"]["index"].clone();
  let names: Vec<(String, Vec<String>)> = idx.as_array().unwrap().iter().map(|i| (i["name"].as_str().unwrap().into(), i["artist"].as_array().unwrap().iter().map(|a| a["name"].as_str().unwrap().into()).collect())).collect();
  assert_eq!(names, vec![("G".into(), vec!["GLUE".into()]), ("H".into(), vec!["The Hosts".into()]), ("O".into(), vec!["Other".into()])], "another computer's song isn't here");
  let hosts = &idx[1]["artist"][0];
  let artist = ok(ask(&e, "getArtist", &[("id", hosts["id"].as_str().unwrap())]))["artist"].clone();
  assert_eq!((artist["albumCount"].as_u64(), artist["album"][0]["name"].as_str(), artist["album"][0]["songCount"].as_u64()), (Some(1), Some("Night"), Some(2)));
  let album = ok(ask(&e, "getAlbum", &[("id", artist["album"][0]["id"].as_str().unwrap())]))["album"].clone();
  assert_eq!(titles(&album["song"]), vec!["Alpha", "Beta"]);
  let alpha = &album["song"][0];
  assert_eq!((alpha["userRating"].as_i64(), alpha["year"].as_i64(), alpha["suffix"].as_str(), alpha["contentType"].as_str(), alpha["genre"].as_str()), (Some(4), Some(2021), Some("mp3"), Some("audio/mpeg"), Some("House")));
  assert_eq!(ok(ask(&e, "getSong", &[("id", alpha["id"].as_str().unwrap())]))["song"]["title"], "Alpha");
  // An empty search is everything (how Music Assistant reads the library), page by page; the set is a song too.
  let all = ok(ask(&e, "search3", &[("query", "\"\""), ("songCount", "500")]))["searchResult3"].clone();
  assert_eq!(titles(&all["song"]), vec!["Alpha", "Beta", "Gamma", "Friday"]);
  assert_eq!(titles(&ok(ask(&e, "search3", &[("query", ""), ("songCount", "2"), ("songOffset", "2")]))["searchResult3"]["song"]), vec!["Gamma", "Friday"]);
  assert_eq!(titles(&ok(ask(&e, "search3", &[("query", "hosts bet")]))["searchResult3"]["song"]), vec!["Beta"]);
  let albums = ok(ask(&e, "getAlbumList2", &[("type", "alphabeticalByName")]))["albumList2"]["album"].clone();
  assert_eq!(albums.as_array().unwrap().iter().map(|a| a["name"].as_str().unwrap()).collect::<Vec<_>>(), vec!["[No album]", "Mixed sets", "Night"], "the sets' album among them");
  assert_eq!(ok(ask(&e, "getAlbumList2", &[("type", "byGenre"), ("genre", "techno")]))["albumList2"]["album"].as_array().unwrap().len(), 1);
  assert_eq!(ok(ask(&e, "getGenres", &[]))["genres"]["genre"], json!([{ "value": "House", "songCount": 2, "albumCount": 1 }, { "value": "Techno", "songCount": 1, "albumCount": 1 }]));
  // Playlists by their folders; this computer's songs only; a DJ library's read only; the sets as their own playlist.
  let lists = ok(ask(&e, "getPlaylists", &[]))["playlists"]["playlist"].clone();
  let named: Vec<(&str, u64, bool)> = lists.as_array().unwrap().iter().map(|l| (l["name"].as_str().unwrap(), l["songCount"].as_u64().unwrap(), l["readonly"].as_bool().unwrap())).collect();
  assert_eq!(named, vec![("Gigs / Friday", 2, false), ("From rekordbox", 1, true), ("Mixed sets", 1, true)]);
  // What Music Assistant's library (libopensonic) requires of a playlist and an album, never missing or empty.
  let albums = ok(ask(&e, "getAlbumList2", &[("type", "alphabeticalByName"), ("size", "500")]))["albumList2"]["album"].clone();
  for (x, keys) in lists.as_array().unwrap().iter().map(|l| (l, &["id", "name", "songCount", "duration", "created", "changed"][..]))
    .chain(albums.as_array().unwrap().iter().map(|a| (a, &["id", "name", "songCount", "duration", "created"][..]))) {
    for k in keys { assert!(x.get(*k).is_some_and(|v| !v.is_null() && v.as_str() != Some("")), "{k} missing in {x}"); }
  }
  let friday = ok(ask(&e, "getPlaylist", &[("id", lists[0]["id"].as_str().unwrap())]))["playlist"].clone();
  assert_eq!(titles(&friday["entry"]), vec!["Beta", "Alpha"]);
  let mixes = ok(ask(&e, "getPlaylist", &[("id", lists[2]["id"].as_str().unwrap())]))["playlist"]["entry"].clone();
  assert_eq!((mixes[0]["title"].as_str(), mixes[0]["artist"].as_str(), mixes[0]["album"].as_str(), mixes[0]["duration"].as_i64(), mixes[0]["suffix"].as_str()), (Some("Friday"), Some("GLUE"), Some("Mixed sets"), Some(2), Some("wav")));
  // Wrong password, or switched off.
  assert!(matches!(e.subsonic_call("ping", &vec![("u".into(), "dj".into()), ("p".into(), "nope".into())]), Reply::Fail(40, _)));
  _h.0.lock().unwrap().config["subsonic"]["on"] = json!(false);
  assert!(matches!(ask(&e, "ping", &[]), Reply::Fail(0, _)));
}

#[test]
fn stars_ratings_and_playlists_are_glue_edits() {
  let (e, _h, glue) = setup("edits", free_port());
  let lists_file = || -> Value { let mut m = serde_json::Map::new(); for f in std::fs::read_dir(glue.join(C).join("lists")).unwrap() { let f = f.unwrap().path(); let v: Value = serde_json::from_str(&std::fs::read_to_string(&f).unwrap()).unwrap(); m.insert(v["id"].as_str().unwrap().into(), v); } json!({ "items": m }) };
  // A star: the song into the playlist "Favourites" (made now), seen as starred; unstarred: out of it.
  ok(ask(&e, "star", &[("id", "t~p1~c1~ab2"), ("id", "t~p1~c1~ab4"), ("albumId", "a~p1~c1~x")]));
  let fav = lists_file()["items"].as_object().unwrap().values().find(|l| l["name"] == "Favourites").cloned().expect("the favourites' playlist");
  assert_eq!((fav["items"].clone(), fav["parentId"].clone()), (json!(["ab2"]), Value::Null), "another computer's song isn't starred here");
  let starred = ok(ask(&e, "getStarred2", &[]))["starred2"]["song"].clone();
  assert_eq!(titles(&starred), vec!["Beta"]);
  assert!(starred[0]["starred"].as_str().is_some());
  ok(ask(&e, "unstar", &[("id", "t~p1~c1~ab2")]));
  assert!(titles(&ok(ask(&e, "getStarred2", &[]))["starred2"]["song"]).is_empty());
  // A rating: the song's own, in GLUE; 0 takes it off.
  ok(ask(&e, "setRating", &[("id", "t~p1~c1~ab3"), ("rating", "5")]));
  let track = |id: &str| -> Value { let s: Value = serde_json::from_str(&std::fs::read_to_string(glue.join(C).join("tracks/ab.json")).unwrap()).unwrap(); s["items"][id].clone() };
  assert_eq!(track("ab3")["rating"], json!(5));
  assert_eq!(track("ab3")["title"], "Gamma", "the rest of the song as it was");
  ok(ask(&e, "setRating", &[("id", "t~p1~c1~ab3"), ("rating", "0")]));
  assert_eq!(track("ab3")["rating"], Value::Null);
  // A playlist made, changed (its listed entries' positions), renamed, deleted.
  let made = ok(ask(&e, "createPlaylist", &[("name", "Warm up"), ("songId", "t~p1~c1~ab1"), ("songId", "t~p1~c1~ab3")]))["playlist"].clone();
  assert_eq!(titles(&made["entry"]), vec!["Alpha", "Gamma"]);
  let pid = made["id"].as_str().unwrap().to_string();
  ok(ask(&e, "updatePlaylist", &[("playlistId", &pid), ("songIndexToRemove", "0"), ("songIdToAdd", "t~p1~c1~ab2"), ("name", "Warm-up")]));
  let now = ok(ask(&e, "getPlaylist", &[("id", &pid)]))["playlist"].clone();
  assert_eq!((now["name"].as_str(), titles(&now["entry"])), (Some("Warm-up"), vec!["Gamma".to_string(), "Beta".to_string()]));
  // Friday's listed entries skip another computer's song; removing the second listed one keeps it.
  ok(ask(&e, "updatePlaylist", &[("playlistId", "l~p1~c1~l1"), ("songIndexToRemove", "1")]));
  assert_eq!(lists_file()["items"]["l1"]["items"], json!(["ab2", "ab4"]));
  // Music Assistant moves a song by sending the list again: another computer's song stays.
  ok(ask(&e, "createPlaylist", &[("playlistId", "l~p1~c1~l1"), ("songId", "t~p1~c1~ab1"), ("songId", "t~p1~c1~ab2")]));
  assert_eq!(lists_file()["items"]["l1"]["items"], json!(["ab1", "ab2", "ab4"]));
  assert!(matches!(ask(&e, "updatePlaylist", &[("playlistId", "l~p1~c1~l2"), ("songIdToAdd", "t~p1~c1~ab1")]), Reply::Fail(50, _)), "a DJ library's playlist");
  ok(ask(&e, "deletePlaylist", &[("id", &pid)]));
  assert!(matches!(ask(&e, "getPlaylist", &[("id", &pid)]), Reply::Fail(70, _)));
}

/// A request over HTTP/1.0 to the server: status line, headers, body.
fn http(port: u16, path: &str, range: Option<&str>) -> (String, String, Vec<u8>) {
  let mut s = std::net::TcpStream::connect(("127.0.0.1", port)).unwrap();
  let r = range.map(|r| format!("Range: {r}\r\n")).unwrap_or_default();
  write!(s, "GET {path} HTTP/1.0\r\nHost: x\r\n{r}\r\n").unwrap();
  let mut b = vec![];
  s.read_to_end(&mut b).unwrap();
  let at = b.windows(4).position(|w| w == b"\r\n\r\n").unwrap();
  let head = String::from_utf8_lossy(&b[..at]).to_string();
  (head.lines().next().unwrap().to_string(), head, b[at + 4..].to_vec())
}

#[test]
fn served_over_http_as_music_assistant_asks() {
  let port = free_port();
  let (e, h, _) = setup("http", port);
  e.subsonic_follow();
  // A token login (md5 of the password and a salt), JSON and XML.
  let auth = "u=dj&t=26719a1196d2a940705a59634eb18eab&s=c19b2d&v=1.16.1&c=test";
  let (status, _, body) = http(port, &format!("/rest/ping.view?{auth}&f=json"), None);
  assert!(status.contains("200"), "{status}");
  let v: Value = serde_json::from_slice(&body).unwrap();
  assert_eq!((v["subsonic-response"]["status"].as_str(), v["subsonic-response"]["openSubsonic"].as_bool(), v["subsonic-response"]["serverVersion"].as_str()), (Some("ok"), Some(true), Some("0.88.0")));
  let (_, head, body) = http(port, &format!("/rest/getMusicFolders?{auth}"), None);
  assert!(head.to_lowercase().contains("text/xml"));
  assert!(String::from_utf8(body).unwrap().contains("<musicFolders><musicFolder id=\"1\" name=\"Main\"/></musicFolders>"));
  // A song as its file, and a part of it (a player seeking).
  let size = std::fs::metadata(std::path::Path::new(h.config()["folders"]["r1"].as_str().unwrap()).join("a.mp3")).unwrap().len();
  let (status, _, body) = http(port, &format!("/rest/stream.view?{auth}&id=t~p1~c1~ab1"), None);
  assert!(status.contains("200") && body.len() as u64 == size);
  let (status, head, body) = http(port, &format!("/rest/stream.view?{auth}&id=t~p1~c1~ab1"), Some("bytes=10-19"));
  assert!(status.contains("206") && head.contains(&format!("bytes 10-19/{size}")) && body.len() == 10, "{head}");
  // Its cover, from its tags.
  let (status, head, body) = http(port, &format!("/rest/getCoverArt.view?{auth}&id=t~p1~c1~ab1&size=300"), None);
  assert!(status.contains("200") && head.contains("image/jpeg") && body.len() > 100, "{head}");
  // A set: mixed now, as WAV, 2 s at 44.1 kHz.
  let (status, head, body) = http(port, &format!("/rest/stream.view?{auth}&id=m~p1~c1~l1"), None);
  assert!(status.contains("200") && head.contains("audio/wav"), "{head}");
  assert_eq!(&body[..4], b"RIFF");
  assert_eq!(body.len(), 44 + 2 * 44100 * 4);
  assert!(body[44..].iter().any(|b| *b != 0), "the mix has sound");
  // Not served on a wrong password; closed when switched off.
  let (_, _, body) = http(port, "/rest/ping.view?u=dj&p=nope&f=json", None);
  assert_eq!(serde_json::from_slice::<Value>(&body).unwrap()["subsonic-response"]["error"]["code"], 40);
  h.0.lock().unwrap().config["subsonic"]["on"] = json!(false);
  e.subsonic_follow();
  std::thread::sleep(std::time::Duration::from_millis(300));
  assert!(std::net::TcpStream::connect(("127.0.0.1", port)).is_err());
  // On again, on the same port (it was let go at once).
  h.0.lock().unwrap().config["subsonic"]["on"] = json!(true);
  e.subsonic_follow();
  assert_eq!(e.subsonic_json()["error"], Value::Null);
  assert!(http(port, &format!("/rest/ping.view?{auth}&f=json"), None).0.contains("200"));
}
