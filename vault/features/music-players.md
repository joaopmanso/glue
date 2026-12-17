---
status: shipped
milestone: M9
updated: 2026-12-17
adrs: [0215]
---
# Music players (Music Assistant, Subsonic apps)

## Now
- **What it is:** GLUE Home is an OpenSubsonic server (ADR 0215). Music Assistant (Home Assistant's) and any Subsonic
  app on the home network play the GLUE library as GLUE has it.
- **Turning it on:** in GLUE Home's settings › **Music players**: switch it on, then choose a user name, a password and
  a port (4040 unless set).
  - It shows the computer's address and the port, with the steps for Music Assistant (Settings › Music providers › Add
    › Open Subsonic).
  - It's off while GLUE Home is stopped. Windows asks once whether GLUE Home may accept connections from the network.
- **What players see:**
  - each collection GLUE Home shares, as a music folder;
  - its artists and albums (by artist and album name);
  - this computer's songs, with GLUE's song info, rating, tempo, format and cover;
  - its playlists, by folder ("Gigs / Friday"); a DJ library's ones are read only;
  - **Mixed sets:** each set as one long song by GLUE, mixed by GLUE Home as it plays (WAV), in the album and playlist
    "Mixed sets".
- **What players change, in GLUE** (synced to every device):
  - ratings (whole stars);
  - favourites: the playlist **Favourites** (made at the first star);
  - playlists: made, changed, renamed, deleted; a song moved in Music Assistant keeps another computer's songs in the
    playlist.
- **Not done:**
  - converting songs: they're sent as they are;
  - plays counted;
  - stars on albums or artists;
  - lyrics;
  - podcasts and radio (empty answers).
- **Code:**
  - `crates/glue-engine/src/subsonic.rs`: the server, the API, the library as read per revision, the set as WAV;
  - its tests in `crates/glue-engine/tests/subsonic.rs` (and `e2e/home.spec.ts`: the settings);
  - the settings in `home/ui/Settings.svelte` (`#sec-players`), `subsonic` in GLUE Home's config, its state in the
    status's `subsonic`.

## 2026-12-16 · First version (GLUE Home 0.88)
- **Why:** the user wanted GLUE as a source for Music Assistant in Home Assistant.
- **Checked against Music Assistant's provider source:**
  - the library sync (`search3` with an empty query, paged; `getAlbumList2` alphabetically by artist);
  - streaming (`stream`, seeking by byte range);
  - favourites (`star` and `unstar`);
  - playlists (`createPlaylist` with an id to replace, `updatePlaylist`).
- **Tried with Music Assistant** (2026-12-17): it syncs and plays; playlists load from 0.88.1.

## 2026-12-17 · Tried with the real Music Assistant (GLUE Home 0.88.1)
- **The user:** it works; playlists failed to load: "field changed of type str is missing in playlist instance".
- **Fixed:** the "Mixed sets" playlist lacked `changed`. libopensonic requires on a playlist `id`, `name`, `songCount`,
  `duration`, `created`, `changed`; on an album `id`, `name`, `songCount`, `duration`, `created`; on a genre
  `value`, `songCount`, `albumCount`; on a song `id`, `isDir`, `title`; a music folder's `id` is an int. All dates are
  strings. The test checks playlists and albums.
