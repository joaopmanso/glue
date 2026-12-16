---
status: accepted
date: 2026-12-16
---
# 0215. GLUE Home serves music players on the home network as an OpenSubsonic server

## Context
- **The user, 2026-12-16:** "I have Music Assistant in Home Assistant. I want to be able to use Glue server as a source
  for it."
- **Music Assistant's sources:** its music providers include **Open Subsonic**, for any server that speaks the
  OpenSubsonic API (tested against Navidrome and Gonic). Its file provider can also read a music folder, but it would
  see the files only, without GLUE's playlists, ratings, cleaned-up song info or sets.
- **How Music Assistant uses the API** (its provider's source, `music_assistant/providers/opensubsonic`, read
  2026-12-16, through `libopensonic`):
  - it logs in with `ping`; `getOpenSubsonicExtensions` is optional;
  - it syncs songs with `search3` and an empty query, page by page (200 at a time), albums with `getAlbumList2`
    alphabetically by artist, artists with `getArtists`, playlists with `getPlaylists` and `getPlaylist`;
  - it plays the URL of `stream` (the file itself by default) and seeks;
  - its favourites are `star` and `unstar`; playlists are changed with `createPlaylist` and `updatePlaylist`, and a song
    is moved by sending the whole list again through `createPlaylist`.
- **The non-negotiables:**
  - no GLUE server that sees the music: this server is the user's own GLUE Home, and it sends songs only to players on
    their network;
  - one writer of the GLUE folder (ADR 0051): whatever a player changes has to go through the engine.
- **The local link isn't usable for this:** it listens on 127.0.0.1 only (ADR 0048), and Home Assistant usually runs
  on another machine.

## Decision
- **GLUE Home's engine answers the OpenSubsonic API** (`crates/glue-engine/src/subsonic.rs`, API version 1.16.1,
  `openSubsonic: true`), in JSON, XML or JSONP, GET or form POST.
- **Off unless the user turns it on** in GLUE Home's settings (Music players):
  - it needs a user name and a password, which are kept in GLUE Home's settings file (Subsonic's token login hashes
    the password itself with a salt, so it can't be kept as a hash);
  - it listens on every address of the computer, on its own port (4040 unless the user sets another);
  - it is closed while GLUE Home is stopped;
  - logins are checked by token (`t` and `s`), by password or by `enc:` password; `getOpenSubsonicExtensions` is
    answered without a login, as the spec asks.
- **What it serves:**
  - **Collections:** each collection GLUE Home shares is a music folder. Only this computer's songs are served; another
    computer's songs in a shared collection aren't here to stream.
  - **Artists and albums:** made from the songs' artist and album. An album is keyed by its artist and its name, since
    GLUE has no album artist. Songs with no album go under "[No album]".
  - **Songs:** each with GLUE's song info, rating, tempo, format (sample rate, bits, channels, bitrate), and its cover
    from its tags, as GLUE Home keeps covers.
  - **Playlists:** GLUE's playlists, named by their folders ("Gigs / Friday"). A DJ library's playlists are read only.
- **Changes are GLUE's own edits,** through `Engine::edit` (so the shared sync carries them):
  - a rating is the song's GLUE rating (whole stars);
  - **favourites are a GLUE playlist called "Favourites"** at the top level, made at the first star. They show and can
    be changed in GLUE too. Albums and artists have no stars in GLUE: starring them changes nothing;
  - playlists can be made, changed, renamed and deleted. A playlist replaced by a player (a song moved) keeps the
    songs it can't see, another computer's songs;
  - no plays are counted (`scrobble` does nothing).
- **Songs are sent as their files,** with byte ranges, and nothing is converted.
- **Sets:**
  - each playlist mixed as a set (ADR 0199) is a song of the album "Mixed sets" by "GLUE", and of a read-only playlist
    of that name;
  - GLUE Home mixes it as it's played (ADR 0204) and sends it as 16-bit 44.1 kHz WAV, with its length given, from any
    byte (seeking) or second (`timeOffset`);
  - its session closes when the player stops reading.
- **What it needs is kept as built:**
  - the served library is read from the engine's stores once per revision of the library, so a request costs no disk
    reads;
  - GLUE Home's window shows this computer's network address and the port, with the steps for Music Assistant.

## Alternatives considered
- **Music Assistant's file provider on the music folders:** works today with no change, but Music Assistant would see
  the files only, without GLUE's playlists, ratings, favourites or sets. The help mentions it.
- **A Music Assistant provider of GLUE's own** (Python, upstreamed or kept as a custom provider): more work, only for
  Music Assistant, and maintained in someone else's project. OpenSubsonic also serves every Subsonic app.
- **On the local link:** it's 127.0.0.1 only and token-per-website by design (ADR 0048, 0115). A separate listener keeps
  that link as it is.
- **Favourites kept by GLUE Home outside the library:** they wouldn't be seen in GLUE or on other devices. A playlist is
  visible and editable everywhere.
- **Converting songs (to MP3 or Opus) for players:** not needed by Music Assistant, which reads the files through
  ffmpeg. Left for when a player needs it.

## Consequences
- **Music Assistant** adds GLUE as an Open Subsonic provider: the server `http://<the computer's address>`, the port,
  and the user name and password. Any Subsonic app works the same way.
- **The first time it listens,** Windows (and macOS) ask whether GLUE Home may accept connections from the network. The
  user has to allow it on private networks.
- **The login travels over plain http,** as with Navidrome on a home network. It's not for the internet; the help says
  so.
- **The PC has to be on** with GLUE Home running, as with any media server.
- **tiny_http wakes its listener by connecting to the address it listens on, `0.0.0.0`,** which Windows refuses.
  Closing the server connects to 127.0.0.1 itself, so the port is free at once and can be used again.
- **GLUE Home 0.88.**
