---
updated: 2026-12-17
---
# Changelog

Newest first. Each entry: date, milestone, what changed, links.

## 2026-12-17 · GLUE Home 0.88.1: Music Assistant loads the playlists (ADR 0215; M9)
- **The user:** "it works", but playlists failed with "field changed of type str is missing in playlist instance".
- **Why:** the "Mixed sets" playlist had no `changed`, which Music Assistant's library (libopensonic) requires; an empty
  `createdAt` could also have given an empty date.
- **Fix:** every playlist has `created` and `changed`, every album `created`, never empty (1970 when GLUE has no date).
  `crates/glue-engine/tests/subsonic.rs` now checks every playlist and album for libopensonic's required fields.

## 2026-12-16 · GLUE Home 0.88 serves Music Assistant and Subsonic apps (ADR 0215; M9)
- **Why:** the user wanted GLUE as a source for Music Assistant in Home Assistant.
- **The server** (`crates/glue-engine/src/subsonic.rs`): the OpenSubsonic API (1.16.1) on its own port (4040 unless
  set), on every address, off unless switched on with a user name and password, closed while GLUE Home is stopped.
  - **Served:** shared collections as music folders; this computer's songs, artists and albums; playlists by folder;
    covers; songs as their files with byte ranges; each set as a WAV song of "Mixed sets", mixed as it plays.
  - **Changed through the engine:** ratings, favourites (the playlist "Favourites"), playlists made, changed, renamed and
    deleted. A playlist replaced by a player keeps another computer's songs; a DJ library's playlists are read only.
  - **Checked against Music Assistant's provider source:** the empty-query `search3` sync, `getAlbumList2`,
    `star` and `unstar`, `createPlaylist` with an id.
  - Closing it frees the port at once (tiny_http's own wake-up connects to 0.0.0.0, which Windows refuses).
- **GLUE Home's settings:** a Music players page (`#sec-players`) with the switch, user name, password and port, and
  the address and steps for Music Assistant.
- **Tests:** `crates/glue-engine/tests/subsonic.rs` (browsing, edits, HTTP with token login, ranges, a cover, a set as
  WAV, closed and opened again); `e2e/home.spec.ts` (the settings, a login, closed when off).
- **Help:** `glue-home.md`, "Music Assistant and other music players".

## 2026-12-05 · One set on every device, GLUE Home 0.87 draws waveforms, the phone's player (ADR 0214; M10, M7)
- **Why:** the user, on the iPhone: sets stayed on "Placing beat grids" (the phone downloaded every song to place
  grids); "I want the sets to propagate and have a single version"; basic set edits on the phone; "touching a track
  should open the player page … a visual of the waveform and cuepoints".
- **Sets** (`src/lib/sets/set.svelte.ts`, `src/core/sets/fits.ts`):
  - a plan records its playlist (`SetPlan.of`); `planFits` decides whether the kept one is used, the same on every
    device; a set that fits opens at once;
  - planned again only when the playlist changed or the user asks, its choices kept;
  - planning's waveforms come through `lib/waves.ts` `waveFor` (cache, else GLUE Home, else the file here); a device
    never downloads a song to plan; `notice` and `busy` say what's happening;
  - `remove` and `add` (songs out of and into the set and its playlist); `reorder` and `replan` wait for the
    waveforms.
- **GLUE Home 0.87:**
  - `crates/glue-audio` `waveform` (`audio/waveform.rs`): `computeWaveform` and `monoOf` ported, held byte for byte
    by `tests/golden/*/waveform.json`;
  - the engine's `wave` request (`answers.rs` `full_wave`): the browser's waveform file, kept in `v/` while the song is
    the same, made one at a time, PENDING after 10 s; `v/` tidied and moved with the rest of the cache.
- **The phone:**
  - a tap on a song plays it and opens the player (`PhonePlayer.svelte`), never pausing the one playing;
  - the player: tempo, key, quality, rating, `PhoneWave.svelte` (the waveform with cue points as the seek bar), Add
    to playlist, Song page, Artist, More;
  - the song page gets the waveform;
  - the set page: dragging by a handle, level ±1 dB, key lock, take out, Add songs.
- **Prepare** gets its waveform through `waveFor` too (another computer's song: from its GLUE Home).
- **Tests:**
  - `tests/setFits.test.ts`; the golden waveforms; `crates/glue-engine/tests/answers.rs` (`wave` made, kept, made
    again for another file);
  - `e2e/phone-remote-set.spec.ts`: planned again on the phone from GLUE Home's waveforms, no song served;
  - `e2e/phone-sets.spec.ts`: the new edits, and the set opened again as left;
  - `e2e/phone-ui.spec.ts` and `e2e/phone.spec.ts`: the tap opens the player, the waveform seeks.
- **Help** (`phone.md`, `sets.md`).

## 2026-12-05 · GLUE Home 0.86 streams a set to another device (ADR 0213; M10, M11)
- **Why:** the user chose to have sets on the phone, mixed by GLUE Home and streamed (ADR 0204's remote half).
- **Spikes:** `unsafe-libopus` (libopus in Rust, BSD) builds on Windows and Apple Silicon with no C toolchain, 43× real
  time at 192 kbps; WebCodecs decodes Opus and FLAC in the Mac mini's WebKit (iOS **[UNVERIFIED]**).
- **GLUE Home:**
  - `crates/glue-engine/src/opus.rs`: a streaming 44.1→48 kHz resampler, exact at any block size, and the Opus
    encoder;
  - `sets.rs`: `set_opus`, `set_credit` and `set_stop`, with a `Gate` per session;
  - `answers.rs`: the `set-*` requests and `Answer::Stream`;
  - `crates/glue-rtc`: `Server::send_stream`;
  - the test engine's `stream-next {pull}`.
- **The website:**
  - `src/lib/sets/remote.ts` (`RemoteSet`);
  - the preview plays another computer's stream through a 48 kHz worklet, says "Mixed by GLUE Home on <computer>", and
    works out who mixes before Play;
  - `remoteFiles.ask`: streams (size -1);
  - `transfer.ts`: the requests.
- **Tests:** `opus.rs` unit tests; `e2e/phone-remote-set.spec.ts` (a minute-long set played on a phone past its first
  credit).
- **Help** (`sets.md`).

## 2026-12-05 · GLUE on the phone as a companion app (ADR 0212; M7, M11)
- **Why:** the user: "it feels like the mobile version of the website not a full fledged app … feature the desktop
  features like playlists and song management, set creation … no need for the splash page just a login page. the icon
  could be improved to match the website one."
- **The app's start:** a login (`PhoneStart.svelte`), then the library opening, "Who's using GLUE?" as a list, or "No
  library on this account yet" (`shared.listed` now public).
- **Tabs:** Home (`PhoneHome`), Library (`PhoneLibrary`, Browse inside), Playlists (`PhoneLists`, covers), Sets
  (`PhoneSets`), Search (`PhoneSearch`); the account sheet (`AccountSheet`) in place of More.
  - Large titles; grouped lists styled once in `PhoneApp`.
  - New line icons in `Icon.svelte`.
  - `Mosaic.svelte` for playlists' and sets' covers.
- **The phone's song page** (`PhoneSong`) and **set page** (`PhoneSet`).
  - "Mix it as a set…" in a playlist's ⋯.
  - The set's names and length shared with the desktop (`lib/sets/names.ts`).
- **A Filter sheet** (`PhoneFilters`) and a BPM and key column on song rows.
- **Gluey in the bar** on the phone. The phone's first tour points at Home's GLUE Home card.
- **The app's icon** (branch `mobile`): `mobile/app/icon.svg`, rendered by `mobile/scripts/icon.mjs`, copied into the
  Xcode project by `app.sh`.
- **Tests:** `e2e/phone-sets.spec.ts` (new); `phone-ui`, `phone`, `narrow`, `guide` and `appsignin` follow the
  new tabs and the login.

## 2026-12-05 · GLUE on the iPhone: the app, and signing in through Safari (ADR 0211; branch `mobile`, the website and GLUE Cloud on `main`)
- **Why:** the user: "it opens and analyses and plays. stem separation crashed it. I need google support to sync it with my glue home instance".
- **The app** (`mobile/app`, Tauri 2): the live website in one window (`?app=ios`), Safari for links leaving GLUE, background audio declared; `mobile/scripts/app.sh` (`mac.sh app`) builds, signs in the Mac's logged-in session, installs over Wi-Fi and opens it. Tauri's CLI and CocoaPods on the Mac.
- **Sign-in through Safari** (ADR 0211): in the app, "Sign in with Google" opens Safari with the hash of a secret the app keeps; Safari, signed in, gets a single-use code for it (`/v1/auth/app-code`, `app_codes`, migration 0013) and links back by `glueapp://`; the app trades the code and the secret (`/v1/auth/app`) for its own device, "GLUE app on iPhone". `AppSignIn.svelte`, `inApp()`, `appChallenge()`; tests in `tests/cloud.test.ts` and `e2e/appsignin.spec.ts`; help (`phone.md`).
- **No stem separation in the app** for now: it closed the app (the web view's memory).

## 2026-12-04 · The mobile apps planned (ADR 0210 accepted; M11; branch `mobile`)
- **Why:** the user asked for iOS and Android apps, with CarPlay, Apple Watch and Apple TV essential, tested through
  TestFlight.
- **Added:**
  - research/mobile-apps.md: Rust's tvOS and watchOS targets tier 2 since 1.95; no web view on tvOS or watchOS;
    CarPlay's entitlement; TestFlight; Tauri's generated Xcode project;
  - ADR 0210, accepted by the user ("you can accept the plan and start working on it … keep this work on a separate branch");
  - features/mobile-apps.md;
  - roadmap M11.
- **Step 0 begun (branch `mobile`):**
  - `crates/glue-mobile` (UniFFI 0.33): `core_version`, `probe_song` (`glue_audio::decode_song`), `set_length` (`glue_sets::Mixer`), with Rust tests;
  - `mobile/apple/GlueCore`, a Swift package over the XCFramework, with XCTest;
  - `mobile/scripts/build-core.sh` and `test-core.sh`;
  - `.github/workflows/mobile.yml`: the core's tests on macOS and on iPhone, Apple TV and Apple Watch simulators; the core for Android and its Kotlin bindings;
  - `mobile/README.md`, the user's setup guide;
  - development stays on Windows: `mobile/scripts/mac.sh` drives the Mac mini over SSH (send, build, test, devices, unlock), and the guide sets up Remote Login, a key and the devices' Wi-Fi pairing;
  - a free Apple ID to begin with, the membership before CarPlay;
  - spike 2 passed in CI: the core's Swift tests on iPhone, Apple TV and Apple Watch simulators, the core and its Kotlin bindings for Android (a release build isn't stripped: UniFFI needs its symbols);
  - `mobile/scripts/mac-setup.sh` (on the Mac: Homebrew, Xcode through `xcodes`, its platforms, Rust, Remote Login, Screen Sharing, no sleeping) and `mac-pair.sh` (on Windows: a key, `glue-mac` in ~/.ssh/config);
  - the user's Mac mini set up (macOS 27.0.1, Xcode 27.2, Rust 1.100.1, the iOS, tvOS and watchOS 27.2 simulators; the iPhone 17 paired, over Wi-Fi too), and spike 2 passed there from Windows: the core for all seven Apple targets, its tests on the Mac and on iPhone, Apple TV and Apple Watch simulators;
  - GLUE Probe (`mobile/apple/Probe`, XcodeGen) on the user's iPhone 17 from Windows: `mac.sh probe` builds, signs (free Personal Team, read from the Mac's Xcode account), installs over Wi-Fi and opens it; the core decoded a 3-minute WAV in 0.13 s. Signing runs in the Mac's logged-in session (`mobile/scripts/gui.sh`, a one-off launchd job), as an SSH session's keychain stays locked;
  - `mac.sh` keeps the files' dates when sending them, so the core isn't rebuilt when nothing changed;
  - `mac.sh test` builds the core before testing, and its SSH keeps the connection alive through a long, quiet build (one was reset).

## 2026-11-27 · The set's menu as labelled tiles; no jump to a song's start (ADR 0209; website only)
- **Why:** the user: selecting a song zoomed in past its start, then moving it, jumped to its start; the menu's round
  icons should look more professional.
- **Fixed:** a song or hand-over chosen is scrolled into view only when none of it shows, never during a drag, and only
  when the choice changes.
- **The menu:** tiles (icon and word, 28 px, 7 px corners, glass, the accent on icons) in fixed spots round a dot.
- **Tests:** `e2e/sets.spec.ts`: a song selected zoomed in past its start doesn't scroll the timeline.

## 2026-11-27 · The set's menu: only buttons round the pointer, wherever it's clicked (ADR 0208; website only)
- **Why:** the user didn't want information and a menu mixed in one round box, and the running order's clicks opened the
  menu up on the timeline.
- **Changed:**
  - the menu's centre is a dot;
  - the level is two buttons (−1 dB, +1 dB);
  - the menu and the hand-over box beside it are `position: fixed` at the pointer, from the timeline or a song's name in
    the running order (`menuAt`);
  - a page scroll closes the menu.
- **Tests:** `e2e/sets.spec.ts`: the menu opens at a running-order row; the level read from the song's block.

## 2026-11-27 · The set's menu trimmed and always there; following the playhead by choice (ADR 0207; website only)
- **Why:** the user: the menu didn't always show, was cluttered, and "Cut" fell outside the hand-over box; the view
  pulled back to the playhead after every zoom or scroll.
- **Fixed:**
  - a click on the (invisible) bass strip opens the menu; only a drag there edits the bass;
  - the strip grows to 22 px, not 34;
  - a click on the selected song opens or moves the menu there;
  - a grab after 450 ms;
  - a cancelled pointer lets go;
  - the hand-over box's grid is `minmax(0, 1fr)`.
- **The menu:** fixed, labelled places (Play, Mix in, Mix out, Key lock, Page, Bass ×), the level − / + in the middle,
  earlier/later left to the drag; only its buttons take the pointer.
- **Follow** (`#set-follow` by Play): off after a wheel, the zoom buttons, Fit or any scroll it didn't make; on again
  with the toggle.
- **Tests:** `e2e/sets.spec.ts`: a click on the strip opens the menu; follow turned off by a zoom and on by the toggle.

## 2026-11-27 · The set's page: one round menu, a pinned timeline, a part exported; the site's ground (ADR 0206; website only)
- **Why:** the user: a faint grid to line up by, one round menu on a song instead of separate song and hand-over boxes,
  a bass strip that's easier to find with a × per stretch, zoom no further out than the set, less clutter (the
  tracklist in a modal), a running order that fills as it plays and whose boxes can be reached when scrolled, a part of
  the set exported, and a less plain black ground.
- **The timeline** (`SetLanes.svelte`):
  - each lane washed and gridded (bars, 4 bars, phrases in the accent);
  - zoom floored at Fit;
  - the song's round menu (`#set-pop-song`, ids `set-song-*`, Mix in/out open `#set-pop-fx` beside it);
  - the bass strip on any song on hover, grown under the pointer, a × on each stretch;
  - the export part marked on the time bar.
- **The page** (`SetView.svelte`):
  - the transport and timeline sticky;
  - the running order fills the song playing (an equaliser for its number), the hand-over playing lit;
  - export: the whole set or a part (`edit.ts` `part`);
  - the tracklist in a `<dialog>`.
- **The site** (`app.css`): the ground gets a faint accent glow (top right, foot left) and fine 60° lines fading from
  the corners, from the theme's own colours.
- **Tests:**
  - `tests/sets.test.ts`: `part`;
  - `e2e/sets.spec.ts`: the menu and Mix out beside it, the zoom floor, the strip and its ×, a part exported, the
    tracklist modal.

## 2026-11-27 · GLUE Home 0.85: hand-overs on the drop, the bass by hand, several songs selected (ADR 0205; M10 B)
- **Why:** the user, after 0.84: drops that don't line up ("looking to the initial part of the song sometimes doesn't
  match on the drop"); never the outgoing song without its bass for long under the incoming one's intro; several clips
  selected; the bass cut or opened over part of a song; press and hold to grab a song.
- **The planner** (`plan.ts`):
  - `bassBars`, `introOf`, `dropsOf` read drops from the waveform's lows (a bassline holds the lows between the
    kicks), or from the loudness without a waveform;
  - the incoming song comes in so its drop lands where the bass changes hands (`fx.swap`); a layer's swap moves onto a
    later drop;
  - a new plan first makes the waveforms the cache lacks ("Finding the drops").
- **The automation:** a bass swap and a layer turn on the swap point; `SetItem.lows` (the bass by hand over spans)
  applied last.
- **Edits** (`edit.ts`):
  - `moveSongs`, `setLows`, `clearLows`;
  - `trimIn` keeps spans, swap and drop where they play.
- **The timeline:**
  - Shift or Ctrl + click selects several (their box: level, key lock, earlier or later), dragged together;
  - press and hold grabs a song;
  - a selected song's bass strip.
- **`glue-sets`:** `LowSpan`, the swap as pivot, the spans; goldens regenerated (`layer-swap-lows` new).
- **Tests:**
  - `tests/sets.test.ts`: drops from the lows, the in-point on the drop, the bass never cut under an intro, spans,
    trims, group moves;
  - `e2e/sets.spec.ts`: the bass strip, Shift + click and a group moved, press and hold.

## 2026-11-27 · GLUE Home 0.84: it mixes the set and streams it to the tab (ADR 0204; M10 B, R2–R3)
- **Why:** the user: "rethink all audio being handled in the browser … a streamed version while all the processing is
  handled on the glue home instance". They chose GLUE Home mixing whenever it runs.
- **`crates/glue-sets`:** the set mixer (tempo map, resampler, WSOLA, isolator, filter, echo, limiter, automation,
  mixer), ported line for line. It's held to the TypeScript by `tests/golden/sets` (synthetic songs from exact
  arithmetic, every style), within 1e-6, at about 200× real time.
- **`glue_audio::decode_song`:** any format for mixing (`analyse` shares `decode_compressed` with it).
- **The engine:** set sessions (`sets.rs`: `setOpen`, `setPlan`, `setClose`); songs read at a player's priority
  (`Host::read_song_playing`), decoded ahead, a few kept.
- **The local link:** `/set/<id>/pcm?from=`, the mix streamed as it's rendered, held back by its reader.
- **The website:**
  - `HomeSet` (`src/lib/sets/home.ts`);
  - the preview worker reads GLUE Home's stream (`runHome`), and the mixdown worker writes the file from it
    (`fromHome`);
  - "Mixed by GLUE Home";
  - a song the tab can't read is drawn as a line, not an error.
- **CI:** `glue-sets`' goldens and Clippy (`home.yml`).
- **Tests:**
  - `tests/sets.golden.test.ts`, `crates/glue-sets/tests/golden.rs`;
  - `crates/glue-audio/tests/decode_song.rs`;
  - `e2e/homemode.spec.ts`: a set mixed by GLUE Home, previewed and exported, the tab copying no songs;
  - the test engine and `e2e/fakeHome.ts` stream `/set/<id>/pcm`.

## 2026-11-27 · Sets: whose bass plays in a hand-over (ADR 0203; M10 B; website only)
- **Why:** the user: "choose which song has full bass going on, perhaps even choosing more than one to be on at the same
  time for maximum double bass effect"; chosen per hand-over, plus a swap point dragged.
- **The automation** (`automation.ts`): `fx.bass` (auto, out, in, both) overrides the lows of the style; `fx.swap` moves
  where the bass changes hands; `bassSwapAt` places the marker.
- **The hand-over's box:** a Bass row. **The timeline:** an orange bass marker, dragged a bar at a time.
- **Tests:** `tests/sets.test.ts` (each choice, a moved swap); `e2e/sets.spec.ts` (Both, the marker dragged).

## 2026-11-27 · Sets: a length to fit, layering on 3 decks, the timeline's gestures (ADR 0202; M10 B; website only)
- **Why:** the user, on the set builder: wheel zoom; "clicking on the track should select it and show its options, not
  default to move it"; drag to navigate; seeking only on the time bar; "how long you want the set to be"; "the 3 deck
  option is basically just the same as 2 decks"; an icon on the playlist; "a box on the icon's position instead" of the
  panel.
- **The plan** (`plan.ts`):
  - `length`: every song's share shrinks (never under 40 %), then songs come off the end;
  - on 3 decks, songs that sound alike (likeness ≥ 0.72, tempos within 4 %, keys fit) are layered with the new style
    `layer` (`automation.ts`): 48 bars along, three at once for 16, one bass at a time.
- **The timeline** (`SetLanes.svelte`):
  - wheel zoom; drag to scroll;
  - a click selects a song (only a selected song moves, its edges shown);
  - the time bar seeks;
  - a song's box and a hand-over's box open in place (the panel is gone).
- **The page:** a Length choice; the running order's names and hand-overs open the boxes on the timeline.
- **The sidebar:** a crossfader mark on a playlist with a set (`Icon` `mix`).
- **Help:** "Mixing a set" (the timeline's gestures, the length, 3 decks).
- **Tests:**
  - `tests/sets.test.ts`: the length fitted, the layering, one bass at a time;
  - `e2e/sets.spec.ts`: boxes, wheel zoom, drag to scroll, select then drag, length, the sidebar mark.

## 2026-11-27 · Sets shaped by hand and heard live; cleaner double drops (ADR 0201; M10 B, S3; website only)
- **Why:** the user, on the first release: "most previews don't work and overall looks terrible, it should feel
  interactive and dynamic … mix sounds good". Then, on an exported set: "a lot of artefacts and noise on some mixes,
  specially the double drop ones".
- **The sound** (`dsp.ts`, `mixer.ts`):
  - **headroom:** songs together over one song's power come down (equal power); two songs at full come down 3 dB each;
  - **the limiter** glides down over its look-ahead, with no steps (the old one stepped every 64 samples, a buzz);
  - **WSOLA** uses normalised correlation and keeps a song's own continuation, so key lock at a song's own tempo is
    sample-exact.
- **The timeline** (`SetLanes.svelte`, rewritten):
  - per-lane canvases for the view, drawn through the tempo map;
  - songs drawn as heard (volume, bass cut) over a ghost;
  - every song's waveform loaded in the background (only cached ones showed before);
  - drag a song, its start or its end, in whole bars (`core/sets/edit.ts`, clamped to a set that holds together);
  - hand-over chips, a ruler with a playhead, zoom.
- **The page** (`SetView.svelte`, rewritten):
  - a transport (play, time, Space);
  - undo and redo;
  - a hand-over panel (style, ±4 bars, next song earlier or later, Hear it);
  - a running order dragged to reorder (planned again);
  - the export and the tracklist side by side.
- **The preview:** `workers/setplay.worker.ts` runs the mixer about 1.2 s ahead and sends blocks to an AudioWorklet
  (`lib/sets/preview.svelte.ts`). Songs are decoded by `workers/setDecode.ts`, shared with the mixdown.
- **A plan kept on a playlist is no longer planned again** when some of its songs can't be planned (no tempo).
- **Help:** "Mixing a set", rewritten (the timeline, hand-overs, listening, the running order); the tour step too.
- **Tests:**
  - `tests/sets.test.ts`: the limiter without steps, key lock unchanged at a song's own tempo, the hand edits and
    `valid`;
  - `e2e/sets.spec.ts`: a chip's panel, a drag, undo and redo, the preview playing, Hear it, reorder.

## 2026-11-27 · Sets: a playlist mixed and exported as one file (ADR 0199, 0200; M10 B, S1–S2; website only)
- **Why:** the user wants a set builder: "the export is the end product, in this case the mixed set". They chose WAV
  and MP3, presets plus dragging, rendering in the browser, and key lock.
- **The engine** (`src/core/sets/`):
  - every song on one beat clock, with a tempo map;
  - a resampler, WSOLA key lock, a 3-band isolator, a filter, an echo and a limiter;
  - a mixer in fixed hops (any block size gives the same samples).
- **The plan:** hand-overs on 16-bar phrases before each outro; One at a time, Continuous (bass swap) or Double drops
  (drops landing together); cuts between far tempos; songs levelled.
- **The view** `#/set/<id>` ("Mix it as a set…" on a playlist):
  - lanes per deck (2/3), each hand-over's style, one tempo or each song's, key lock;
  - the tracklist;
  - export as WAV 24-bit or MP3 320 in a worker (`mixdown.worker.ts`), written into the save dialog's file as it goes.
- **New dependency:** `@mediabunny/mp3-encoder` 1.60.0 (MPL-2.0).
- **Prepare's grid** now goes through `gridFor` (`src/core/sets/grid.ts`), shared with sets.
- **Help:** "Mixing a set" (`src/help/sets.md`), plus a step in the playlists tour.
- **Tests:** `tests/sets.test.ts` (DSP, the tempo map, planning, the mixer, the tracklist) and `e2e/sets.spec.ts` (a
  playlist mixed, styles, decks, exported as WAV and MP3).

## 2026-11-27 · GLUE Home 0.83: playlists that follow a flow, and a sound profile for every song (ADR 0197, 0198; M2, M10)
- **Why:** the user: the builder is "very basic … the chosen song always is chosen as the first song … the sonic
  semblances of the songs chosen are not really similar. a set should follow a flow". They chose presets plus a curve to
  draw.
- **The sound profile:** every analysis now measures, in the tab and in GLUE Home's engine:
  - integrated loudness;
  - onsets per second;
  - a 20-number timbre;
  - the loudness about every 2 s.
  It's ported line for line and held by the goldens, with a new 20 s fixture, `tests/fixtures/sound-22k-16.wav`.
  `ANALYSIS_VERSION` 3 → 4, so every song is analysed once more; `glue-audio` 0.3.0.
- **Energy 1–10, relative to the collection** (`src/core/library/energy.ts`); Mixed In Key's "Energy N" counts.
- **The builder** (`autoplaylist.ts`, the dialog):
  - flows (presets, a curve to drag), and the BPM can follow the flow;
  - the songs to start from placed by role (where it fits, Opener, At the peak, Closer) instead of first;
  - Sound: varied ↔ close, and the same artist kept 3 songs apart;
  - a beam search;
  - energy shown per song, and the curve with the songs on it.
  Help (Playlists) and the tour step say so.
- **Also:** the builder's BPM is the one in use (the main DJ library's grid too).

## 2026-11-26 · GLUE Home 0.82: Engine DJ takes in GLUE's playlists by itself (ADR 0196; M4, M8)
- **Why:** the user, on the XML: "it works, but forces me to always manually update the rekordbox collection and import to
  EngineDJ. it would be better if it was automatic"; then, after three rounds tried by hand with a library shown as drive
  Z: (made, changed, renamed, deleted and nested lists all reached the Collection when Engine DJ started), "go on with
  the changes", the old top "GLUE" folder to become GLUE's.
- **What:** GLUE Home keeps an Engine DJ library of its own (`<Music>/GLUE/Engine DJ`, `djDrive`; `false` none), made as the
  Collection is and shown to Engine DJ as a drive (`subst`, Windows), and writes into its top "GLUE" folder the lists
  marked *Keep in Engine DJ* while Engine DJ is closed, only when they or the file changed, after a backup
  (`crates/glue-engine/src/djdrive.rs`; the tree shared with the XML, `dj_glued`). Songs Engine DJ has already are its own
  (pointed at in their library); others go in by their whole path. Engine DJ merges it with its Collection when it starts.
- **The user's libraries:** the test library (with the user's go-ahead; each database backed up beside itself first, "m -
  before GLUE drive test…/cleanup 2026-11-26.backup") had its test lists and songs taken out and moved to
  `Music\GLUE\Engine DJ`, where 0.82 picks it up (Engine DJ knows it by its id).
- **Page:** the menu and the kept icon say the lists arrive when Engine DJ starts; *How it gets to Engine DJ…*. **Settings
  window:** Folders › Engine DJ (folder, drive letter, Open, Turn off, what's in it, waiting for Engine DJ to close); the
  XML's row is now "rekordbox XML". Help (DJ libraries, Playlists) and the tours.
- **Tests:** the engine writes the library (a song the Collection has pointed at, another added by path, folders' songs
  counted, the Collection's file unchanged, nothing while Engine DJ is open, unchanged not rewritten, a list Engine DJ
  copied in left alone, a stray one in GLUE's folder taken out, a rename, a backup, everything un-kept, off).

## 2026-11-26 · GLUE Home 0.81: GLUE's playlists reach Engine DJ as a rekordbox XML (ADR 0195; M4 step 3, M8)
- **Why:** the user: "go for the redesign" (after "maybe have glue create a new collection as if it's a new disk
  partition"); asked how, they chose GLUE's XML over a drive-like library, which Engine DJ 5.3 would merge into the
  Collection and write into ([research](research/engine-dj-write-back.md), "Engine DJ 5.3").
- **What:** GLUE Home writes the playlists marked *Keep in Engine DJ* (every collection's, under "GLUE") as a rekordbox XML on
  this computer (`<Music>/GLUE/GLUE.xml`, or `djXml` in its settings; `false`: none), with their songs here, BPM, key,
  Prepare's grid, hot cues, memory cues and loops; written a few seconds after a change, only when it changed
  (`crates/glue-engine/src/djxml.rs`, `glue_interop::rekordbox_out`, the inverse of the rekordbox parser). Engine DJ reads it
  as its rekordbox library (Preferences › Library › rekordbox › the file; *Update Rekordbox Library*). GLUE writes none
  of Engine DJ's files (ADR 0194 stays).
- **Page:** *Keep in Engine DJ* offered whenever GLUE Home has the file (no writes needed), the Engine DJ icon by kept
  lists, *How to see it in Engine DJ…*. **Settings window:** Folders › For Engine DJ (the path, Open, Turn off, what's in
  it). Help (DJ libraries, Playlists) and the tours say how to set Engine DJ up.
- **Tests:** the writer read back by the parser (every field, the grid at each bar, cues, loops, colours, escaping); the
  engine's file from a collection (order, a song not here left out, unchanged not rewritten, emptied, off); e2e: kept from
  the page, in the file with its cue and grid, taken out, no Engine DJ library made.

## 2026-11-26 · The worker trims an MP4 to its edit list's length (the end-to-end tests pass again)
- **Why:** the user: "fix the end to end files". Every run since 2026-11-21 failed on `decode.spec`'s `edit.m4a`: the worker
  gave 960,512 frames, the page 960,000.
- **Cause:** the runner's ffmpeg became 9.1.0 (choco), whose AAC pads the end more than it primes. The file's edit list
  says 960,000 samples after 1,024 of priming, and the page's decoder plays exactly that; mediabunny reads only the edit's
  start, so its duration ran to the last packet's end. The ffmpeg 9.0.2 here pads as much as it primes, so both agreed.
- **Fix:** `mp4Edit` (`src/core/audio/trim.ts`), a port of glue-audio's `mp4_edit` (which already used the segment
  duration): the worker keeps the edit's length. Tests: `trim.test.ts` (a built MP4 padded more than primed, the fixture).

## 2026-11-25 · GLUE Home 0.80: GLUE doesn't write into Engine DJ; the user's Collection put back (ADR 0194)
- **Why:** the user: "engine dj bugs by displaying and then removing tracks, I can't add new tracks or create new playlists,
  and the playlists from glue are no longer getting synced … the priority is to regain control of the features in engine
  DJ".
- **Cause:** Engine DJ 5.3.0.7 (installed 2026-11-20) gave the Collection's database a new id and changed its playlists'
  rows; GLUE Home 0.79's sync took that for changes against what it remembered, and with Engine DJ closed (20:31 and 20:33)
  deleted the user's "2027" and its "Playlist" and made "2027 (2)", "(3)", "(4)" in its GLUE folder, one more each run.
  The databases were sound (SQLite's checks, every playlist chain).
- **Put back** (the user's go-ahead): the Collection's `m.db` as GLUE Home's 20:31 backup had it, before GLUE's first write to
  the rebuilt database; only GLUE's changes differed (every table compared). Kept beside it: `m - before GLUE undo
  2026-11-25.backup`. F: had no playlist change from GLUE.
- **Now:** no writes into Engine DJ unless `engineWrites: true` in GLUE Home's settings (`dj_sync_held` returns first;
  `djEdit` refused); the page doesn't offer what writes, and the ⇄ goes. Reading and following stay. Help (DJ libraries,
  Playlists) and the DJ-libraries tour say it's paused. Tests: writes off by default (`engine.rs`, the e2e test), the
  write code still tested with them on.

## 2026-11-09 · The end-to-end tests pass again: Edge's decoder moved WebM Opus by 24 frames
- **Why:** the user: "take a look at why the github e2e pipeline is failing". It had failed every run since 2026-11-03 (the
  runner's Edge 156), on one test only: `decode.spec.ts` "the worker decodes like the page", on `opus.webm` (the samples
  0.1 apart; rate, channels and length agreeing). Failing locally since Edge 156 on 2026-10-28.
- **Cause, measured** (Edge 157.0.4341.42 against ffmpeg's decode of the same file): the worker's samples are ffmpeg's
  exactly; the page's `decodeAudioData` gives the same samples 24 frames (0.5 ms) later, trimming the start of WebM Opus
  more than before. Ogg Opus and the other formats are still the same to the sample. Nothing in GLUE changed: the worker
  is the one that's right, and it isn't made to follow the browser.
- **Now:** `decodeCheck` also gives the best start within 1 ms (`lag`) and the difference there (`maxDiffAligned`). For WebM
  the test asks for the same samples at most 1 ms apart; every other format stays exact.

## 2026-11-03 · GLUE Cloud: a dead socket no longer stops a device hearing its answers
- **Why:** the user, on the laptop and the iPhone: "Couldn't connect to Desktop, even through the relay (this device: local,
  public, relay; Desktop: no addresses; new)", coming and going by itself; "I refresh it works, I leave the tab open
  without doing anything, it stops working".
- **Cause:** the room (`cloud/src/signal.ts`) relayed to a device's sockets in a loop with nothing catching an error. A socket
  it has closed stays listed until the other end answers or its connection dies, and sending to it throws
  (`Can't call WebSocket send() after close()`). A socket closed as replaced or silent whose other end never answered (a
  frozen tab, a computer asleep, a network gone) therefore stopped every message to that device's newer sockets. Offers
  to GLUE Home still arrived, so it looked online and built its side, and its answers and addresses went nowhere until
  the dead connection finally died.
- **Reproduced** on Cloudflare's runtime locally (workerd, wrangler 4.140.0, the real `signal.ts`): 0 of 3 answers reached the
  live tab, 3 of 3 once the silent connection died, the same message in the log. **After the fix:** 3 of 3 throughout, no
  errors. The stand-in in `tests/signal.test.ts` hid this (it left closed sockets out and never threw): it now does as
  the runtime does.
- **Now:** a socket told to close counts for nothing (`live`): not relayed to, not shown online, not closed twice, and its late
  messages ignored. Each relay is tried on its own; nobody hearing it says "device offline".
- **Not shown:** production's logs weren't read (the symptoms and the local run match), nor exactly how an idle tab leaves
  such a socket behind, so whether this is the whole of the user's failure waits on their hand test.

## 2026-11-03 · Downloads say what they're doing: the song, the speed, the time left
- **Why:** the user: "It's stuck saying downloading 0 of 2 … the download box should be showing this information instead
  of just an empty loading bar. also some expected time to complete would be good."
- **Cause:** the song count moves only when a song is whole, bytes were counted only when a 4 MB piece was whole (about a
  pixel of a large set's bar), and waiting and retries weren't shown, so they looked the same as working.
- **Now:**
  - "Song 3 of 22", a percentage, bytes counted as they arrive;
  - the speed and "about 9 min left" (`core/transferRate.ts`);
  - what it's waiting for, a retry and why, 8 s with nothing arriving;
  - a moving bar until there's something to measure, and while the browser finishes the file.

## 2026-11-03 · Downloads: a song, a selection or a playlist, from any of the user's computers (ADR 0193)
- **Why:** the user: "I want to remotely be able to create a USB drive to play a dj set … download an individual track or
  zip the selected tracks / playlists".
- **Now:**
  - **Download** on a song's and a selection's menu; **Download as a zip** on a playlist's, a folder's, a DJ app
    playlist's and a Discogs playlist's menu (the phone's too);
  - a playlist is a folder of numbered songs, so a set keeps its order on a USB drive;
  - a panel with the progress and Cancel; what couldn't be fetched, or has no file, is left out and listed.
- **How:** see the ADR. Bytes go straight to disk through the save dialog (Chrome, Edge), gathered in the browser
  elsewhere. Another computer's songs come in 4 MB ranges, so a dropped connection carries on where it was.
- **Tests:**
  - `tests/download.test.ts`: the zip (pieces, CRC, ZIP64 with the limit brought down, a failed song dropped) and the names;
  - `library.spec.ts`: a song, a folder of playlists, a closed dialog, no save dialog;
  - `phone.spec.ts`: a song and a selection from another computer, byte for byte;
  - `homemode.spec.ts`: over the local link;
  - by hand, once: normal and ZIP64 zips opened by Python's `zipfile`, .NET's `ZipFile` and Windows Explorer.

## 2026-11-01 · Vinyl scrubbing on the Prepare deck (ADR 0192)
- **Why:** the user: "I would like to have a vinyl feel when I scrub with the music playing, so that it doesn't
  produce clicking sounds."
- **Now:** dragging the deck sounds like a record under the hand.
  - **Speed and pitch** follow the hand, forwards or backwards, with no clicks.
  - **Let go playing:** the motor brings it back to the tempo (about 0.25 s), then the player takes over with a 40 ms
    crossfade.
  - **Let go paused:** a slow stop.
- **How:** the open track decoded once, in the background, into an AudioWorklet platter (`platter.ts`):
  - the hand's position pulled through a platter with mass;
  - cubic interpolation;
  - a low-pass when faster than the record.
  - The player keeps running silently while held, so taking over is a seek.
- **Tests:**
  - `tests/platter.test.ts`: a tone dragged back and forth with no click, the motor back to the tempo, the brake's
    stop, fades without a step;
  - `prepare.spec.ts`: held, dragged, let go, plays on.

## 2026-11-01 · The Prepare waveform: no fixed stripes, the grid behind it
- **Why:** the user: "waveform on cue edit is still broken. I see these vertical lines that are always there so color
  are always messed up".
- **Cause (older than the restyle):**
  - the wave was drawn in CSS pixels on a canvas scaled to the screen;
  - on a 1.25× or 1.5× screen every 1-pixel column straddled device pixels and blended with its neighbour, a fixed
    pattern of lighter and darker stripes;
  - the beat and bar lines were drawn over the wave.
- **Now** (`wave.ts`):
  - the wave and the grid are drawn in device pixels, one column per screen pixel;
  - the grid sits behind the wave (it shows in the quiet parts);
  - bar numbers, cues and the playhead stay on top.

## 2026-11-01 · Fixes after the restyle: the deck's shimmer, the sidebar, the picker, full width, stats
- **The Prepare deck shimmered while playing** (older than the restyle): each pixel column sampled the track from the
  view's start, which moves a fraction of a point every frame, so columns caught different peaks. Now columns are cut
  from the track (`wave.ts`: column k holds points [k·pts, (k+1)·pts)) and slide along whole.
- **The sidebar's Music rows** (after the icons) spread icon, name and count apart (`space-between`); now packed left,
  the count pushed right.
- **The theme picker** marked Classic "current" whatever was chosen (a leftover from before GLUE Stick was the
  default); it now marks the chosen theme. Classic's blurb no longer says "wide grotesque".
- **Full width:** the library, a song's page and the calendar use the whole window (`.wrap.app`: an 8 to 16 px edge, no
  2560 px cap). The homepage, help and Analyze a file keep their margin.
- **Collection stats** fit a wide window without scrolling: wider (up to 1500 px), Quality beside Tempo and Keys.
- Meta lines (`Parts`): a wrapped line no longer opens with a stray hairline. Gluey's "Show the button" checkbox sits
  by its label again.

## 2026-11-01 · Hallmark's Console treatment (ADR 0191)
- **Why:** the user: "use the hallmark github repo to have a more unique and professional looking design … keep the
  color scheme and have minimal ui changes".
- **Audit:** Hallmark's linter found 281 Floor failures; 4 are left, each recorded in ADR 0191.
- **Now (a restyle: layout, colours, words and wiring kept):**
  - Host Grotesk for reading, heavy Archivo for titles, Atkinson Hyperlegible Mono only for measurements (GLUE Stick,
    Classic);
  - sentence-case labels;
  - surface tokens instead of literals (stage, scrim, the floating shadow);
  - disabled states in fill, ink and cursor;
  - transform-only progress bars;
  - `overflow-x: clip` and no `100vw`;
  - line icons instead of emoji;
  - hairline-parted meta lines instead of middle dots;
  - "to" in ranges;
  - no eyebrows;
  - the homepage's scroll reveal removed;
  - the hidden file input out of the tab order.
- **Homepage media:** captured again (`scripts/demo/capture.ts`; its Library-tab locator fixed).
- **Tests:** e2e locators that matched emoji or dotted strings now match the icons' text and `.parts`.

## 2026-11-01 · The Discogs playlist builder (ADR 0190)
- **Why:** the user: "it should be more like the auto playlist from the collection. let me select 1 or more
  tracks/albums and create a playlist based on that, allow me to refine, number of tracks, multiple tracks from same
  record or not, include compilations, specific artists, etc."
- **Now:** a builder in the style of the library's (`discogsBuild.ts`, `DiscogsBuilder.svelte`).
  - **Started** from ticked records (the Discogs view) or tracks (a Discogs playlist), a record's or track's menu, or
    **+ Auto** (the rules alone).
  - **Options:** how many tracks, per record (1/2/any), vinyl/digital/both, compilations, songs from the library,
    avoiding tracks already in the playlists, styles and artists (Prefer/Only), labels, formats, years, Surprise me.
  - **The pick:** tracks like the seeds (style first, then genre, label, years, artists); the rules relax in steps when
    short, each said.
  - **The result:** ↻ and × per track, ↻ Another; Save makes a Discogs playlist to arrange. The live-rules auto
    playlists aren't made any more.
- Tests: `tests/discogsBuild.test.ts` (seeds first, per record, compilations, artists/styles/labels/formats/years,
  vinyl/digital, avoiding, relaxing, the same seed the same list, `replaceOne`); `homemode.spec.ts` (from a ticked
  record, 3 tracks one per record, one taken out, saved and arranged; from a playlist track; from the rules alone).

## 2026-11-01 · GLUE Home 0.79.0: Discogs auto playlists filled at once
- **Why:** the user: an auto playlist always said "No track of your Discogs collection fits these rules yet", even with
  12" vinyl the only filter. Their 311 records had been read by 0.77 (no tracklists). An auto playlist used only records
  with a tracklist, and GLUE Home fetched tracklists only as part of the list's read, so not again for 20 hours.
- **Now:**
  - **GLUE Home:** whatever records lack (a cover not tried, a tracklist not read) is fetched at its next hourly look,
    without reading the list again (`discogs.rs` `discogs_fill`, `lacks`). A cover that can't be had is marked
    (`art: "none"`), not asked again until its picture changes.
  - **The page:** a record whose tracklist isn't known (not read yet, or none on Discogs) counts as one item, the whole
    record (`dg:<release>:`, "Whole record"), or its songs here. Its filters apply at once. "Records with no label" sort
    last by label.
- Tests: `tests/discogs.rs` (a collection read today without tracklists: they're fetched, the list isn't read again,
  nothing more asked after); `discogsLists.test.ts` (whole records).

## 2026-10-31 · Discogs playlists, vinyl and digital (ADR 0189); changes waiting for GLUE Home kept
- **Why:** the user: "create playlists using these songs I have on Discogs … either discogs only or mix and mash with
  digital … under the music -> discogs icon. Auto playlists with some filters such as genres or artists". Their choices:
  vinyl tracks under Discogs only; filters genre and style, artist and label, year and format, vinyl or digital.
- **Now:** **+ Playlist** and **+ Auto** in the Discogs view; the playlists under 💿 Discogs in the sidebar.
  - **Their items** mix songs (they play) and vinyl tracks (`dg:<release>:<position>`: the record, side, label, "On
    vinyl"), added from a record, a track's ＋, or a song's menu, and arranged by hand.
  - **An auto one** follows live rules (`discogsLists.ts`). **Save as a playlist** freezes it.
  - **Kept out of** the library's Playlists, pickers, Engine DJ and exports; the bin and a shared join keep their vinyl
    items.
- **Found on the way** (any edit with GLUE Home):
  - quick edits then a reload were lost (sent 150 ms after the last; "Saving…" didn't count them). Now "Saving…" shows
    while they wait, and closing or reloading sends them (`keepalive`);
  - a file edited while GLUE Home's copy was being read back is no longer undone by that copy.
- **GLUE Home 0.78.0** didn't publish on its first build: a macOS analysis test waited 15 s for its six songs. Now up to
  a minute, and 0.78.0 is built again with this push.
- Tests: `tests/discogsLists.test.ts` (refs, every rule, the order, vinyl / digital), `store.test.ts` (the bin keeps
  vinyl items), `homemode.spec.ts` (a playlist from a record and a song, reordered, an item removed, kept after a
  reload; an auto one by vinyl, digital and style, frozen).

## 2026-10-31 · GLUE Home 0.78.0: Discogs records matched track by track, and by hand (ADR 0188)
- **Why:** the user: "I want to see my discogs collection on Glue to match it on Glue … we should be able to easily match
  them automatically." (They took 0.77's "Connect Discogs" for writing to Discogs: nothing is written there.)
- **Now:** GLUE Home reads each record's tracklist once. Each track matches a song by title and version, the track's or
  the record's artist, and length within 8 s ("In GLUE: 3 of 4 tracks"). **Choose…** on a record shows its tracks with
  their songs, takes one off ("Not on it") or adds one from a library search; kept on the songs (`discogs`,
  `discogsNo`), the automatic match following.
- Tests: `tests/discogs.rs` (tracklists read once, headings left out), `discogsMatch.test.ts` (tracks, remixes,
  compilations, the user's say), `homemode.spec.ts` (partial matches, Add, Not on it, kept on the songs).

## 2026-10-31 · GLUE Home 0.77.0: your Discogs collection in GLUE (ADR 0187)
- **Why:** the user's second Discogs choice (after covers, 0.76): their Discogs collection and wantlist, and which
  records they also have digitally.
- **Now:** with a Discogs token, GLUE Home reads the collection and wantlist (100 a page, a request a second), and the
  new records' covers. It does so after the token is checked, daily, and on Refresh, into `profiles/<p>/discogs.json`.
  **Discogs** in the sidebar (`#/discogs`) lists them: cover, label and catalogue number, year, styles, formats, and
  "In GLUE: N songs" (its album opens) or "Not in GLUE"; filters, search, sort, the wantlist, right-click Open on
  Discogs. Matched on the page (`discogsMatch.ts`): the record's title as the album by one of its artists, a
  compilation on its label, a single by its title. Help article "Discogs" and Gluey's tour.
- Tests: `tests/discogs.rs` (two pages read, covers once, the token to the API only), `tests/discogsMatch.test.ts`,
  `homemode.spec.ts` (the view end to end).

## 2026-10-31 · GLUE Home 0.76.0: covers from Discogs (ADR 0186)
- **Why:** the user: "I want to add discogs support". They chose covers from Discogs and their collection (next), with
  a personal token. ADR 0086 had left Discogs out only for needing one.
- **Now:** GLUE Home's settings take a Discogs token and check it ("Connected as …", or why not). Discogs is the
  fourth cover service: a release search, "Artist - Title" matched, its cover. The token goes to `api.discogs.com`
  only (web.rs `sends`), at a request every 1.1 s, and songs that found nothing before are looked up again once.
- **The API, probed** (its docs refuse automated reads): `vault/research/discogs-api.md`.
- Tests: the covers golden (Discogs addresses and picks, TS and Rust); `tests/discogs.rs` (the check; Discogs asked
  last, with the token, to its API only; nothing found before is asked again); `web.rs` (the token's one host);
  `home.spec.ts` (the settings field, end to end).

## 2026-10-20 · GLUE Home 0.75.0: its cache tidied (ADR 0185)
- **Why:** the user: "why is my appdata library around 30Gb? we need to optimize this asap". Measured: 33 GB, 31 GB of it
  songs' details (`d/`). 20.2 GB were for 41,648 songs no longer in "Electronic", written 2026-09-28 to 10-03 while the
  collection was set up (some files under 25 ids). 4.0 GB were "My collection"'s copy, left by `follow_moves`.
- **Now:** GLUE Home removes the cache files (`s t w d p c`) of songs no longer in their collection, and all of a moved
  collection's once followed. It runs 5 minutes after it starts, then daily, and says so in Activity. A collection it
  can't read is left alone, and so is a file younger than two days. Expected on the desktop: about 33 → 9 GB.
- **Left for the user to choose:** the remaining ~500 KB a song (the 1600 × 512 spectrogram), which the song page and
  the verdict re-check use.
- Test: `tests/engine.rs` "the cache of songs that left is tidied" (songs kept, gone, just analysed; a moved, an
  unreadable and another folder's collection).

## 2026-10-14 · The folder repair turned off (GLUE Home 0.74.1, ADR 0184)
- **The user:** after 0.74.0, every playlist in Engine DJ is locked (a new one can be made and named, nothing more);
  GLUE works.
- **Now:** 0.74.1 no longer runs the repair. The user is asked to quit GLUE Home, copy the databases as they are
  (`DatabaseC5`, `DatabaseF5`), and restore GLUE Home's backups from before the repair
  (`%LOCALAPPDATA%\io.github.joaopmanso.gluehome\library\dj-backups\<uuid>\`, the first one after updating).

## 2026-10-13 · Engine DJ's folders kept as Engine DJ keeps them (GLUE Home 0.74.0, ADR 0183)
- **The user (0.73.4):** "Engine Ref" no longer shows in GLUE but is still in Engine DJ; a playlist inside "2022" still
  can't be changed; nothing can be moved below the last playlist of a list.
- **Found (copies of 2026-10-12):** an Engine DJ folder holds each song of its playlists once, `membershipReference`
  how many of them hold it, and songs of its own (0). The Collection follows this rule except for GLUE's 614 entries.
  F:'s folders don't (12,261 of 16,331 entries wrong), plus 3,020 entries pointing at a database that's gone. GLUE
  wrote every entry with 0 and never a folder's. The lists' and the songs' chains are intact in both.
- **Now:** after every sync, each folder in the Collection and each drive is put as Engine DJ keeps it (written only
  where off, after a backup). The mirror leaves folders' songs alone. On the copies: the Collection 614 entries, F:
  15,244; again: none. Lists, their order and their songs untouched; SQLite's integrity check clean.
- **Open:** "Engine Ref" missing in GLUE, and the last-of-a-list moves: fresh copies asked of the user (DatabaseC5,
  DatabaseF5).

## 2026-10-13 · The account's cloud storage at 100 MB (GLUE Home 0.73.4, GLUE Cloud)
- **The user:** the account's storage near 100 MB for about 20,000 songs; it used to be under 20 MB.
- **Why:** GLUE Home follows Engine DJ's database by its date, reading it again at most every 10 s, and Engine DJ open
  changes that date all the time. Each read wrote the library's record anew (`importedAt`, `origin.modified`), and
  the record (every song of the library, its tree) went to GLUE Cloud's log whole, up to 300 entries before the log
  was folded into the snapshot.
- **Now:** a read that finds nothing new leaves the record as it was (the date it read kept in GLUE Home's memory);
  GLUE Cloud asks for the log to be folded in at 8 MB too (from 20 entries on). The account's number drops at the next
  fold, which the next change brings. Tests: `dj_libraries_are_imported_and_followed_by_glue_home` (failed without
  it), `tests/cloud.test.ts`.

## 2026-10-13 · Streaming stuck on a room gone silent (GLUE Home 0.73.3, GLUE Cloud)
- **The user:** remote streaming stopped on the laptop and the iPhone, twice: mid-song "stopped sending", then every
  song "Couldn't connect to Desktop, even through the relay (…Desktop: no addresses; new)", with the Desktop shown
  online. A reboot of the desktop fixed it the first time; the laptop needed a reload.
- **Why:** the Desktop GLUE Home's socket to GLUE Cloud's room died without closing (asleep, a network change). GLUE
  Cloud still listed it online and passed the offers into it; nobody answered. The pings every 30 s were sent, their
  pongs never checked, on either side.
- **Now:** GLUE Home and the website open a new socket after 75 s without a word (once the room has ponged: the tests'
  stand-in rooms never do); GLUE Cloud lets go of a socket silent for 150 s, checked on each message, so an offer to a
  computer asleep finds it offline; the website tries a GLUE Home that comes back online at once. Tests:
  `tests/room.test.ts`, `tests/signal.test.ts`, `crates/glue-engine/tests/room.rs`.

## 2026-10-13 · Make the drives' copies match the Collection (GLUE Home 0.73.3)
- **The user, testing:** with GLUE Home quit, playlists made in Engine DJ can only be renamed; renaming the one before
  freed "Engine Ref"; "test123" inside "2022" stayed stuck. Engine DJ keeps no log of it. The hypothesis: F:'s copies
  have drifted from the Collection (identical on 2026-10-08) and Engine DJ stalls on new lists beside them.
- **Now:** **Make the drives' copies match…** on an Engine DJ playlist or folder in GLUE's DJ collection (or the library
  for all): with Engine DJ closed, after a backup, its drive copies get the Collection's songs, order, name and place.
  The user's test: on "2022" (on the copies: 26 of 31 lists changed in F:, 3,050 songs in, 3,020 out, nothing else).

## 2026-10-13 · The nightly e2e run without stem separation
- **The user:** the e2e pipeline failed. It was the nightly run, failing every night since 2026-10-02 on one test:
  stem separation needs a GPU and CI's machine has none, so it never finished in its 14 minutes (the runs on each push,
  which leave it out, pass). With the user's go-ahead it runs only when asked for (Run workflow › slow) or locally
  with a GPU (`STEMS=1`).

## 2026-10-12 · Songs GLUE adds to Engine DJ made as Engine DJ's own (GLUE Home 0.73.2)
- **The user, on 0.73.1:** Engine DJ's own playlists editable again; but songs added from GLUE can be removed from a
  playlist in Engine DJ, not moved; GLUE's playlists show right but are read-only; a playlist made in Engine DJ ("Engine
  Ref") couldn't be moved or given a song.
- **Copies before and after Engine DJ opened:** chains, ids and order consistent; Engine DJ makes its lists as GLUE
  does. The songs GLUE added differ from Engine DJ's own in `isMetadataImported` (0, Engine DJ's 1) and `bitrate`
  (none). Now they're made as Engine DJ's own (and the 62 added before put so, once, after a backup; checked on the
  copies: exactly those, Engine DJ's own rows untouched). Whether it's the cause is the user's check, with whether an
  old playlist of Engine DJ's (RAQUEL) can be moved at all.

## 2026-10-10 · The Collection caught up with the songs GLUE had put into the drive only (GLUE Home 0.73.1)
- **The user, on 0.73:** the RAQUEL lists and the GLUE folder show; but songs added from GLUE (with 0.72.x) show only in
  the drive's playlists, not the Collection's; and GLUE's playlists inside its GLUE folder were read-only in Engine DJ.
- **Their databases after 0.73 (copies):** the GLUE folder made in both (same id), empty (the one list kept in it had
  been deleted from GLUE); no other change. In 53 lists the drive's copy had entries the Collection's hadn't: 106 of the
  drive's own songs (added from GLUE with 0.72.x, in 15 lists, "cenas" 19 of them) and 3,034 of drives not plugged in
  (the 2026-10-09 restore's); the Collection has 3,503 the drive hasn't.
- **Now (the user's choice):** once, after a backup, the 106 go into the same lists in the Collection, in the drive's
  order, one entry at a time (the others' entries, and their `membershipReference`, kept). Checked on the copies:
  exactly 106 added, nothing taken out, every other list unchanged (765/765, 624/624).
- **Read-only in Engine DJ:** not seen in the copies (nothing was inside the GLUE folder by then); the user checks
  whether Engine DJ's own playlists are read-only under the drive too (a drive's copy may be Engine DJ's to manage).

## 2026-10-10 · Engine DJ's playlists written as Engine DJ writes them (ADR 0182, GLUE Home 0.73)
- **The user, in Engine DJ:** F: shows under Drives ("Shared"), apart from the Collection; "2022" shows 1,007 songs in
  the Collection and 985 under the drive: the Collection is C:'s tree, the drive its own copy (same ids).
- **Now** ([ADR 0182](../adr/0182-engine-dj-collection-and-its-drive-copies.md)): GLUE Home reads Engine DJ's tree from
  the Collection's database (the Music folder's), writes playlists there with an id free in every database, and makes
  what changed in each drive's copy (only what changed, only lists with that drive's songs or already there). Once,
  after a backup, F:'s 5 GLUE-only lists go and 9047 is the user's "Playlist" again. Writes are on again.
- **Checked on copies of the user's databases** (`real_engine_databases_dry_run`): the repair took out exactly GLUE's 5
  and put 9047 back; a new empty list went into the Collection only; every other list unchanged (764/764, 623/623). A
  first try copied a list's songs from C: into F: when only its place in the order changed: caught and fixed (only what
  changed in the Collection is copied).

## 2026-10-09 · Engine DJ's library on a song's drive found or made; Move to music folder lists this collection's (GLUE Home 0.72.3)
- **The user:** the song that couldn't go said "its drive (C:) has no Engine DJ library", but everything is on F:
  (it was in TO BE SORTED, GLUE Home's incoming folder on C:); "I want it to be added automatically".
- **Now** ([ADR 0181](../adr/0181-engine-dj-libraries-made-where-a-drive-has-none.md)): GLUE Home looks for the start
  disk's Engine DJ library in the Music folder too, and follows links to a file's real place. Making a library where a
  song's drive has none is ready but held: the user then found the GLUE folder isn't shown in Engine DJ (below). The
  user sorted the song into the collection meanwhile, and it went in.
- **The user, 2026-10-10:** the playlists GLUE made show under Engine DJ in GLUE but not in Engine DJ, though Engine DJ
  names a new "Glue" "Glue 2". The user's databases (copies, read only) show why
  (`vault/research/engine-dj-write-back.md`): a playlist has the same id in C:'s (the computer's) and F:'s databases,
  Engine DJ's own new ones are in both, GLUE's 5 are in F: only (hidden), and F:'s ids ran on so that id 9047 is the
  user's "Playlist" in C: and GLUE's "Auto · WONDA" in F:. Also 114 playlists' songs differ (the 2026-10-09 restore is in
  F: only). **GLUE Home 0.72.3 pauses GLUE's playlist writes into Engine DJ** (the DJ collection's edits and the GLUE
  folder) until they're written as Engine DJ writes them; cues, grids and song info still sync.
- **The user:** "Move to music folder" on TO BE SORTED showed old folders. GLUE Home's list is every folder it was ever
  told of; the menu now shows only the open collection's music folders, by their names.

## 2026-10-09 · A song that can't go to Engine DJ stays in GLUE's playlist, and says why (GLUE Home 0.72.2)
- **The user:** a playlist kept in Engine DJ with a song Engine DJ didn't have was made there without the song, and
  then the song was taken out of GLUE's playlist too.
- **Why:** a song GLUE Home can't add to Engine DJ's collection (its file isn't on this computer, it's another
  computer's, its drive has no Engine DJ library…) was left out without a word; the next sync took Engine DJ's list
  (without it) as a change and wrote it into GLUE's.
- **Now:** such a song stays in GLUE's playlist where it was, the reason is kept by list (`djUnsent`), shown as a **!**
  by the playlist's Engine DJ icon and a line in its view, and said in GLUE Home's activity. A song already taken out
  needs adding again.

## 2026-10-09 · One DJ sync at a time; 0.72's copies put right (GLUE Home 0.72.1)
- **The user:** keeping a GLUE playlist in Engine DJ "just started creating multiple copies of it on both glue and
  engine dj".
- **Why:** GLUE Home's DJ timer started a sync every 5 s on a new thread, also while the last one still ran (on the
  user's library a sync can take longer: the 163 MB backup, the first look at 13,000 songs' info). Two at once both
  read that GLUE's playlist wasn't in Engine DJ yet, both made it, and each brought the other's back into GLUE as new;
  the next round again. A test with four syncs at once makes copies (even a "GLUE (2)" folder) without the fix.
- **Now:** one turn of the timer at a time, and every sync (and the answers to its questions and clashes) one at a
  time; which Engine DJ playlist is which is kept the moment it's written. Once, GLUE Home puts it right: the GLUE
  folders 0.72 made in Engine DJ are emptied (only where everything in them is named as GLUE's), GLUE's copies (the
  same name but for " (2)"s, in the same place, the oldest kept) go into Recently deleted, backups of both first; the
  next sync makes GLUE's again, once.

## 2026-10-09 · GLUE's playlists in Engine DJ's "GLUE" folder, both ways (ADR 0180, GLUE Home 0.72)
- **The user:** GLUE's own playlists synced into the DJ apps under a "GLUE" folder repeating GLUE's structure, the apps'
  icons showing which are synced; both ways; Engine DJ first.
- **Now** ([ADR 0180](../adr/0180-glues-playlists-in-engine-djs-glue-folder.md)): **Keep in Engine DJ** on a playlist
  or folder (the Engine DJ icon by it); GLUE Home keeps it in Engine DJ's GLUE folder, inside GLUE's folders, merged
  both ways (ADR 0171's merge, pointed at that folder). ADR 0171's two tests replaced by one for the GLUE folder.

## 2026-10-09 · Engine DJ edited from GLUE's DJ collection; song info both ways (ADR 0179, GLUE Home 0.72)
- **The user:** "add / edit / remove songs and playlists directly in the DJ collection, not needing to actually import
  them"; their choice: playlists and folders, the songs in them, and the songs' info.
- **Now** ([ADR 0179](../adr/0179-engine-dj-edited-in-the-dj-collection.md)): with the main Engine DJ library kept in
  step, its playlists are made, renamed, moved and deleted from the sidebar's DJ tree, songs added (dropped on one, or
  "Add to Engine DJ playlist"), reordered and removed in its view. Each shows at once (an amber ● while it waits) and
  GLUE Home writes it into Engine DJ when it's closed, after a backup. A song's info goes both ways with its cues.

## 2026-10-09 · Engine DJ's playlists back in its DJ collection (ADR 0178, GLUE Home 0.71)
- **The user:** with the Engine DJ sync, all of its playlists were under Playlists, not only the imported ones, and a
  deleted one came back. "If I import the playlist it shows under playlists, if not it keeps under the DJ Collection."
- **Why:** turning the sync on imported the whole tree (ADR 0171), and GLUE Home imported it again whenever GLUE's
  Engine DJ folder was missing.
- **Now** ([ADR 0178](../adr/0178-dj-playlists-stay-in-the-dj-collection.md)): a DJ app's playlists stay in its DJ
  collection; a copy is an import, following the library one way (gone ones leave a minute later, as for any library);
  turning the sync on brings none in. GLUE Home 0.71 takes every Engine DJ copy out of GLUE's playlists once (the
  user's choice; a backup first, `backups/pre-engine-playlists-…zip`, and each into Recently deleted). Cues, loops and
  grids still sync; playlists aren't changed in Engine DJ until the next steps.
- **Next (planned with the user):** edit Engine DJ's playlists, their songs and the songs' info in the DJ collection;
  GLUE's own playlists mirrored both ways in Engine DJ's "GLUE" folder, the app's icon by each synced one; rekordbox
  later.

## 2026-10-09 · Opening shows its progress, and waits less (ADR 0177)
- **The user, on the laptop:** 5–10 s of a dark page saying "Opening your library…" at the start, and when changing
  collection a library saying 0 songs with nothing chosen in the collection list; "it should display some sort of
  loading bar whenever things are happening in the background".
- **Why (a copy of the laptop's GLUE folder, 1,813 files):** about 5 s looking for GLUE Home before anything opened
  (three tries one after another, each about 2 s on Windows when nothing answers), then 2.0–2.6 s reading the
  collection (eight browser calls a file); a switch showed the library with no collection meanwhile.
- **Now** ([ADR 0177](../adr/0177-opening-shows-its-progress.md)):
  - a card with a bar (each step, the files read of how many) at the start and while a collection opens; the collection
    list keeps naming it; a line along the top of every page while something opens or a job runs;
  - GLUE Home looked for on all its ports at once after 0.3 s (about 2 s at worst, not 5);
  - the collection's files read through their folder's listing, 32 at a time: 1.2–1.5 s instead of 2.3–2.6 s.

## 2026-10-09 · Songs from another computer start in about a second; the timing off the player (ADR 0176)
- **The user, after ADR 0174 and 0175:** "it's working great … it's taking around 1 second to start now" (the iPhone on
  5G, where it took about 10 s, and over 20 s before ADR 0174).
- **"That debug info on the player needs to be hidden":** the start's timing is off the phone's player sheet and the
  computer's tooltip, and out of the help ([ADR 0176](../adr/0176-a-songs-start-timing-in-the-console-only.md)); the
  console still says it once a song plays.

## 2026-10-09 · Back from the background, connected at once (ADR 0175)
- **The user, after ADR 0174:** on Wi-Fi the iPhone and the desktop start much faster; on 5G the iPhone still took
  about 10 s, where Plexamp starts the same song at once.
- **Why:** nothing reacted to the page coming back from the background. The room's socket could look open while dead
  (a handshake on it waited out 20 s), or reconnect after a back-off grown meanwhile; a song went first to the session
  that had died, and a new one was made only after that timed out.
- **Now** ([ADR 0175](../adr/0175-back-from-the-background-connected-at-once.md)): after more than 10 s away, the room
  is connected again and the sessions made again at once; a handshake waits for the room up to 8 s.
- **The phone's player sheet** shows where a song's start went (under the artist), as the computer's tooltip does: on
  5G, it says whether the time is the handshake, the relay or the first music.

## 2026-10-09 · Another computer's songs stream as they arrive (ADR 0174)
- **The user:** a WAV on a network folder took well over 20 s to start on the iPhone and over 5 s on the laptop, and
  Plexamp or Plex played it at once from the same computer.
- **Why:** the streaming service worker answered each range with a piece fetched whole, up to 8 MB when the player
  named the range's end (Safari does), then waited for the player to ask again. GLUE Home's channel wasn't the limit
  (9 MB/s to Edge over loopback).
- **Now:** the worker answers as a stream, the first bytes as soon as GLUE Home sends them and the rest as it comes,
  a piece at a time while the player has room ([ADR 0174](../adr/0174-songs-stream-as-they-arrive.md)).
- **And a song's start says where its time went** (the player line's tooltip, and the console): a new connection or
  not, the first answer, the first music, the first sound, and the route (direct on the same network, through the
  router, or through GLUE Cloud's relay).
- `e2e/phone.spec.ts` fetches a stream as Safari and Chrome ask for it: the file's bytes. The first try stalled after
  its first piece (the stream doesn't always ask for more by itself); the test caught it.

## 2026-10-09 · No file linked: "Ruff House" is "Ruffhouse", and a match chosen by hand
- **Why:** the user: Engine DJ still pointed at `../Music Collection/J_Kenzo/09 Ruff House.aiff` (removed as a duplicate)
  while GLUE's copy kept is `J_Kenzo, Rod Azlan/05 Ruffhouse (feat. Rod Azlan).aiff`; Engine DJ's record was a greyed
  song with no file. "They should be removed if correctly updated, or if no match can be made I should be able to
  match it manually somehow." The file was gone before Engine DJ's library was read (2026-10-03), so GLUE never knew
  they were one song, and the matcher scored the pair 0 ("ruff house" and "ruffhouse" share no word).
- **Now:** titles equal but for their spaces match (and are compared: indexed that way too); the pair is offered at
  about 65 %. **Choose…** on any song in No file linked (matched or not), or right-click a song with no file ›
  **Link to a song in your library…**, searches the library and links the one picked. Linked, the DJ library's record
  goes with it; GLUE Home's sync (ADR 0172) then points Engine DJ's playlists at the kept copy.
- Tests: `noFileMatch.test.ts` (the user's pair); `library.spec.ts` "No file linked…" (Choose…, the menu entry).

## 2026-10-09 · The sidebar's counts and ⋯ stay in reach; Engine DJ's lost entries restored
- **Why:** the user: "the right hand side "..." and counters disappear if left side is not wide enough… I have to go
  over 3 or 4 folders so by the time I choose a playlist it's much larger than the left view… missing a horizontal
  scroll bar". The sidebar and its sections are grids: their column took the longest name's width (deep in folders),
  and the sidebar clipped the rest, counts and ⋯ included.
- **Now:** one column no wider than the sidebar (`minmax(0, 1fr)`); a long name ends in "…" (its whole name on hover),
  its count, ✓ and ⋯ never shrink. Test: `library.spec.ts` "a long playlist name deep in folders…".
- **The restore (ADR 0173), on the user's go-ahead** ("use the m copy backup"): Engine DJ closed, F:'s `m.db` copied to
  `m - before GLUE restore.backup` next to it, then 3,414 entries of the four unplugged drives put back into 17
  playlists from `m - Copy.backup` (2026-09-26): 21,580 → 24,994 entries, integrity ok, a second run finds nothing.

## 2026-10-09 · The tags filter narrows
- **Why:** the user: "it's a filter, so If I choose a tag I should now only see the songs that have that tag, and any
  other tag those songs may have. so I can filter more, for example lossless -> dubstep --> chill. the left side should
  keep the additive tag way… the column filter should filter by chosen tag."
- **Now:** the Tags column's filter (and Filter › Tags) keeps the songs with every tag ticked and offers only the tags
  of the songs left; **Any of them** switches back to any. The sidebar's **Show only it here** still adds (any of them).
  Chips joined by "and" / "or". Help: library, playlists. Test: `library.spec.ts` "tags: …".

## 2026-10-09 · GLUE Home 0.70.0: Engine DJ's playlists lost other drives' songs; fixed (ADR 0173)
- **What happened:** with 0.68–0.69 the playlist sync removed from Engine DJ's playlists the songs of drives GLUE
  hadn't read (not plugged in). The first sync put them last and recorded that as agreed; the next took them for songs
  removed in GLUE. Found while looking into what the user took for a loop (three syncs, three 163 MB backups in 20 s).
  When Engine DJ reopened, it put back what the C: and G: copies of the tree had. About 3,400 entries of four drives in
  17 playlists are still missing. The user switched the sync off and closed Engine DJ.
- **Now:** only the entries GLUE knows are merged; the others stay where they are (`glue_interop::sync::splice`): a
  removal leaves its own place, an addition goes after its neighbour, and playlists GLUE has no copy of keep their place
  among their siblings. One backup per database each time Engine DJ has been closed (`DjWatch.backed`), not per sync.
- **Recovery:** `crates/glue-interop/examples/restore_lists.rs` puts the songs of databases GLUE doesn't read back into
  the library's playlists from another copy of the tree (a drive's database, or the user's copy of F:'s from
  2026-09-26, read entry by entry where it's damaged). Reports first; writes with a backup, Engine DJ closed, on the
  user's go-ahead. Tried on a copy: the September copy gives 3,414 entries into 17 playlists, integrity ok, nothing more
  on a second run.
- Tests: the splice's cases; an engine test (a stick's songs in a playlist through syncs, a reorder and a removal in
  GLUE, in step in one round, one backup while Engine DJ stays closed and a new one after it opened).

## 2026-10-09 · GLUE Home 0.69.0: Engine DJ's playlist order, and songs pointed at the copy kept (ADR 0172)
- **Why:** the user, after making a playlist in GLUE that showed up in Engine DJ (confirmed): "because of the duplicate
  clean up the engine DJ now points to songs that no longer exist… update those references with the best copy chosen.
  also… playlist is always added to the end."
- **Now:** before the playlists, GLUE Home points each Engine DJ song whose file is gone at the copy GLUE kept: the record
  names the kept file (same drive, Engine DJ not having it yet: id, cues and history kept), or the song Engine DJ has for
  it takes the playlist entries (and the cues, where it has none), or another drive's song does. The order of playlists
  among their siblings is merged both ways like their songs (`enginedb::set_order`; the website's re-sort is off for a
  library kept in step): a new playlist goes where it was put.
- Tests: Engine DJ's order written and read on its schema; an engine test (the two kinds of song pointed at the copy
  kept, without the playlist sync putting the gone one back; a reorder each way; a new playlist in the middle).

## 2026-10-09 · GLUE Home 0.68.0: Engine DJ's playlists kept in step both ways (ADR 0171, phase 3 of ADR 0168)
- **Why:** the user: "add songs to a playlist or create new playlists on Glue and be able to move them into … engine
  dj … without the drag box". Their choices: songs Engine DJ lacks added to its collection; deletes asked; the playlists
  in GLUE's Engine DJ folder are the synced ones. No experiment: Engine DJ's settings name the library database (F: on
  the desktop), which GLUE already follows.
- **Now:** turning the sync on brings all of Engine DJ's playlists into GLUE's Engine DJ folder. GLUE Home merges each
  playlist three ways (name and place: the side that changed them, both GLUE's; songs: the side that changed them, both
  merged), makes new GLUE playlists of that folder in Engine DJ (as Engine DJ writes them: `glue_interop::enginedb`,
  tested on Engine DJ's own schema, `tests/fixtures/engine-schema.sql`), adds songs it lacks to the collection of their
  drive's database, and asks about a playlist gone from one side (in the sidebar). The website no longer removes a gone
  list's copy for a library kept in step (import goldens). A playlist failure is logged and doesn't stop the cues' sync.
- A library kept in step since 0.67 (before its playlists came in with it) gets all of them at GLUE Home's next sync.
- **Deploy:** the first macOS build failed `enginedb` 's path test (Windows paths, read as one part on macOS): `rel_path`
  now reads a path as text with either separator, and knows macOS's drives (`/Volumes/<name>`, the start disk). The
  Windows build had published its files: half a release again (as 0.64.0). **GLUE Home's release is all or nothing
  now** (`.github/workflows/home.yml`): each build keeps its files as an artifact, and one job after both passed makes
  the release with every file and `latest.json`. 0.68.0's half release deleted, published whole with the next push.
- Tests: Engine DJ's writes against its schema and triggers (made, moved, renamed, deleted, songs in order, a song
  added), the playlist merge, an engine test both ways (a song added, a rename each way, a new playlist, a delete each
  way asked and answered), `e2e/homemode.spec.ts` (a playlist renamed in GLUE's sidebar is renamed in Engine DJ).

## 2026-10-09 · GLUE Home 0.67.0: Engine DJ kept in step both ways (ADR 0170, phase 2 of ADR 0168)
- **Why:** the user's goal (2026-10-08): prepare songs in GLUE, and have Engine DJ follow (and the other way round).
- **Now:** "Keep in step both ways…" on the main Engine DJ library (`Source.sync`). GLUE Home merges each song's hot
  cues, saved loops and beat grid three ways (`glue_interop::sync`): GLUE's pads are Engine DJ's hot cues, its memory
  loops Engine DJ's saved loops (slots kept); each side's change goes to the other; a change on both is a clash, settled
  in the song's Prepare. It writes Engine DJ's `PerformanceData` (and `bpmAnalyzed` with a grid) only while Engine DJ and
  its analyser aren't running, after a copy of the database in its cache, every unknown byte kept; Engine DJ's changes
  come into GLUE as its own edit. The sidebar's ⇄ says whether changes wait for Engine DJ to close.
- **Changed:** Engine DJ's saved loops are read as memory loops (they were pad loops in 0.65, colliding with hot cues).
- Tests: the merge (each side's change, both, nothing agreed yet, GLUE's prep slot by slot), the blobs written and read
  back (main cue, analysed grid and extra bytes kept), an engine test on a throwaway Engine DJ database (waiting while
  it runs, written with a backup, a change taken, a clash settled), `e2e/homemode.spec.ts` "the main Engine DJ library
  is kept in step both ways".
- **Tests:** `e2e/fakeHome.ts` ignores a write to an engine that already stopped (a late reply at a test's end gave
  "write EPIPE", about 1 run in 4 of `homemode.spec.ts` "the screen takes GLUE Home's analyses" two at a time).

## 2026-10-08 · GLUE Home 0.66.0: the main DJ library (ADR 0169)
- **Why:** the user, seeing Engine DJ's grids and cues in Prepare: "much like the 'main folder' there should be a 'main
  dj collection' that would default to always show and sync to that collection".
- **Now:** one DJ library per computer can be the main one (`Source.main`; the sidebar's library menu, or "Make it
  main" in Prepare; marked "main"). A song's BPM is GLUE's correction, then the main library's grid, then the analysis;
  its grid and cues GLUE's own, else the main library's (on the pads too: setting one makes the list GLUE's). Every
  read of the library keeps the mark, in GLUE Home as on the website. The two-way sync (ADR 0168) will be with it.
- Tests: the import goldens mark libraries main (and unmark them) across reads; `e2e/prepare.spec.ts`: rekordbox made
  main shows its grid (126 BPM, also in the library) and cues without a click, a pad set then keeps them.

## 2026-10-08 · GLUE Home 0.65.0: every DJ app's cues, loops and beat grid in Prepare (ADR 0168, phase 1)
- **Why:** the user (2026-10-08): prepare songs in GLUE, synced both ways with the DJ apps (playlists, cues, loops,
  grids). Decided with them: write-back allowed (opt-in per library, a backup before each write, only while the app is
  closed), Engine DJ first, clashes asked, the grid included. ADR 0168 supersedes ADR 0010. This release is phase 1, read
  only.
- **Now:** Engine DJ's hot cues, moved main cue, loops and beat grid are read from `PerformanceData`
  (`core/interop/enginePerf.ts`, `glue_interop::perf`; layout from libdjinterop and the user's own songs, in
  `vault/research/engine-dj-write-back.md`); rekordbox's grid from `TEMPO`, Traktor's from its AutoGrid. Each DJ
  library's record keeps its grid next to its cues. Prepare's **In your DJ apps** shows each app's, with **Use its
  cues** and **Use its grid**.
- A library read before this (no grids kept yet) is read once more by GLUE Home after the update.
- Checked on a copy of the user's F: library: 6,871 songs, all with a grid, 4,602 with cues (4,563 hot cues, 10 loops,
  135 moved main cues).
- Tests: the Engine DJ golden gains packed cues, loops and grids (and a song with only trackData, one cut short);
  rekordbox's and Traktor's grids; `e2e/prepare.spec.ts` "Prepare shows what each DJ app has".

## 2026-10-08 · GLUE Home 0.64.0: DJ libraries in GLUE Home (ADR 0167)
- **Why:** the next step to "GLUE Home IS THE APP" before cue points and real-time integrations: with GLUE Home
  running, DJ libraries were still followed by the page (each change sent over the local link whole, nothing followed
  without a tab), and finding them in the music folders was off.
- **Now:** `crates/glue-interop` reads rekordbox, Traktor, Apple Music, Serato, Engine DJ (SQLite, from a copy) and M3U
  as the website does, and brings them in as `applyImport` / `syncLinkedLists` do; GLUE Home's engine follows every
  collection's libraries it can reach every 5 s, finds new ones in the music folders and the GLUE folder, and imports
  the one the page adds. The page shows each one's state and asks for Refresh.
- Tests: `tests/golden/interop` (eight cases of library files with JavaScript's corners) and `tests/golden/import`
  (rekordbox over six reads, an Engine DJ set, a shared collection), replayed in Rust byte for byte; engine tests for
  the import, the following, the lease and a lost file, and the finder; `e2e/homemode.spec.ts` "it finds a DJ library
  in the music folder, imports it and follows it live itself".
- **Deploy:** the first macOS build failed an older room test (`removed_from_the_account_or_replaced`): it waited for
  "removed" while the state already said so, and read the engine mid-start. The test now waits for the new start's own
  answer; 0.64.0 published with the next push.

## 2026-10-08 · GLUE Home 0.63.0: GLUE Home makes old verdicts again and repairs a collection when it opens (ADR 0166)
- **Why:** ADR 0162 left two of the page's open-time jobs with nobody doing them while GLUE Home runs: verdicts made by
  older rules made again (`recheckVerdicts`), and the repairs (`tidyTracks`: songs naming a removed import, songs
  without a file whose file is here; `joinCopies`: this computer's song that's another computer's, the same file).
- **Now:** GLUE Home does both, in Rust, once per collection per run and only while no tab is the writer:
  `glue_audio::recheck` (the verdict and summary from the stored details), the engine's `verdicts.rs` (one edit, one
  event); `glue_store::tidy` (`tidy_tracks`, `match_tracks`, `copies_to_join`, `join_copies`, `add_copy`), the engine's
  `repairs.rs` (one edit; a backup first above 10 songs to join), the join again after a sync brings songs.
- Tests: the analysis goldens gain `recheck.json` (six fixtures and the demo), the store goldens `tidy` and `join`, all
  replayed in Rust byte for byte; engine tests for each.

## 2026-10-08 · GLUE Home 0.62.0: GLUE Home makes the duplicate groups (ADR 0165)
- **Now:** the page's grouping and playlist rewrite are pure functions (`buildGroups`, `bestLists`), and GLUE Home's
  in Rust (`dupes.rs`, with `names.rs` `song_name` and `version_of`), to the byte the website's
  (`tests/golden/dupes/groups.json`, every rule at work). GLUE Home makes the groups after each match and half a second
  after the songs, the user's say or another computer's matches change, and points playlists at the best copies; the
  page shows its groups and does no duplicates work.
- **Also:** with GLUE Home, the page's quick fetches of its result no longer grey out "Check again" (a click in that
  moment did nothing); only a real "Check again" shows "Comparing…".
- Tests: `e2e/homemode.spec.ts` "it finds the duplicates" (now: grouped by GLUE Home, a playlist on the best copy,
  "Keep · not a duplicate" through it), the groups golden in Rust.
- **Deploy:** GLUE Home 0.62.0 was published but the website's deploy failed: the new groups golden test didn't
  typecheck (`bitrate: null` against `TrackFormat`). Locally only the last line of `npm run check` was read (its
  first checker's); read its exit code. Fixed with the next push, with two tests made to wait for what they check
  (the native check, after the analysis is done; the join's notice, among others).

## 2026-10-08 · GLUE Home 0.61.0: GLUE Home matches the duplicates (ADR 0164)
- **Why:** the user, after ADR 0163: "I want to get all of these moved to Rust so that we can move on to the DJ
  library cue points and real-time integrations". Duplicates first: with GLUE Home running the page still read every
  fingerprint, matched them in a worker and published the result (forcing a full sync).
- **Now:** `crates/glue-engine/src/dupes.rs`, the website's matcher line for line (to the byte: `tests/golden/dupes`),
  over GLUE Home's cached fingerprints (8,318 of the desktop's 8,320 analysed songs have one): five seconds after its
  analysis saves results (the new songs only), or every song on "Check again"; kept in its cache, published in a
  shared collection. The page asks it (`dupes`) and still builds the groups (they move next).
- Tests: `e2e/homemode.spec.ts` "it finds the duplicates" (a 40 s song and its copy, analysed and matched by GLUE
  Home, shown in the tab; "Check again"), the golden, `dupes.rs` units.

## 2026-10-08 · GLUE Home 0.60.0: one computer never clashes with itself; clashes shown with GLUE Home (ADR 0163)
- **Why:** the desktop's sync state held 61 clashes "by" its own GLUE Home (the page and GLUE Home both writing the
  same songs' length and format before ADR 0162), never shown: with GLUE Home running the page doesn't sync, and only a
  syncing page showed the box. A real clash between computers would have been hidden the same way.
- **Now:**
  - a sync's `Place.own` names this computer's other devices: their changes never clash; ones recorded before are
    dropped (website and Rust alike, sync golden `own`);
  - with GLUE Home running, its clashes show in the tab's box and are answered through it (engine `clashes`,
    `resolve`);
  - found on the way: a tab in Home mode sent whole song records, so a cover found just after a clash was settled put
    the old title back (`Covers.readTags`), and GLUE Home's analysis saved records read before letting go of its
    store. A tab's song now carries the record it had (`was`) and the engine applies only what changed
    (`changed_over`); the analysis builds and saves under one hold of the store.
- Tests: `e2e/homemode.spec.ts` "the clashes its syncs left" (5 of 5; failed 2 of 3 before the two races were
  fixed), Rust `changed_over` and `set_at` units, sync golden `own`.
- **Also:** with GLUE Home running, a row drawn before the tab attached to its engine didn't ask GLUE Home's cache for
  its overview (`fromCache` waited for the attachment) and made it here from the song's analysis instead; it asks
  as soon as GLUE Home runs the library (`lib.homeRuns()`, ADR 0162).
- **The tests under load** (the full suite failed 1–2 tests a run since Edge 154): Edge 154's automatic tab freeze
  turned off for test browsers (`e2e/launch.ts`: `msAutomaticTabFreeze`…); the local link's send waits 60 s for
  "Sent" ("100%" is what's handed to the connection); the player test waits for the queue to be saved before reloading
  (it waited a fixed 600 ms). Full suite: 108 of 108.

## 2026-10-08 · A song's page is a sheet over the library
- **The user:** the details page shouldn't be a separate page (faster, friendlier). Chosen: a sheet over the library
  (rather than a side panel).
- **Now:** `#/track/<id>` shows `TrackSheet.svelte` over the library, which stays mounted underneath (its scroll, view
  and selection as they were; nothing drawn again on closing), dimmed. ✕, Esc (unless a menu or another dialog is on
  top), a click beside it, "← Library" or Back close it. Its tabs, Previous and Next replace the address, so closing is
  one step back to the view it came from; opened from an address directly, the library's address replaces it. The
  player bar stays under it. Help: song-page.md. Test: `e2e/library.spec.ts` "a song opens in a sheet".

## 2026-10-08 · Each library view has its address
- **The user:** an address for the view shown, as a song's page has.
- **Now:** `#/duplicates`, `#/recently-added`, `#/lower-quality`, `#/no-file`, `#/playlist/<id>`, `#/tag/<name>`,
  `#/browse/artist/<name>`… (`view.svelte.ts` `viewHash` / `viewOf`; All tracks is `#/all-tracks`). The address is the view:
  choosing one is a step in the browser's history (replacing the history state of the entry below), a reload or a link
  opens it, one gone since opens All tracks; `#/` alone is the library as it was. A view that goes while it's shown
  (a playlist deleted, the songs added on their own taken into a folder) gives way to All tracks. A reload stays on its
  view now: tests that reloaded and expected All tracks choose it. Help: library.md. Test: `e2e/library.spec.ts` "each
  view has its address".
- **Seen while testing:** `e2e/library.spec.ts` "the local link…" (`Sent to Desktop` within 30 s) failed in 3 of 5 full
  runs under load today, passing alone (4 of 4); the send's last confirmation is late, nothing of the views'.

## 2026-10-08 · Back and Forward go through the library's views
- **The user:** the mouse's back button, on Duplicates (or any view), left GLUE for the page before it; it should go
  back to the view before, without views becoming pages of their own.
- **Now:** each view chosen in the library is a step in the browser's history at the same address (the view kept in
  its state, `view.svelte.ts` `viewStep`); Back and Forward choose it again (a playlist deleted since: All tracks),
  and Back from a song's page finds the view it was opened from. Help: library.md. Test: `e2e/library.spec.ts`
  "the browser’s Back and Forward".

## 2026-10-08 · Duplicates: each copy's waveform, scrubbed; copies heard side by side
- **The user:** a waveform on the Duplicates tab, to see whether it's the same song; scrub instead of playing from the
  start each time.
- **Now:** each copy shows its waveform (the rows' Overview cell, always as a waveform; the same size and place as the
  library's, the user's ask once seen), to the group's time
  scale, so the same recording lines up and a trimmed or longer copy shows. Click plays from that spot, drag scrubs.
  With a copy of the group playing, another copy's play starts at the same moment. Help: duplicates.md. Test:
  `e2e/library.spec.ts` "duplicates by hand".

## 2026-10-07 · With GLUE Home running, the page froze a few seconds after opening (ADR 0162)
- **The user:** the whole site froze a few seconds after opening, on the desktop ("No file linked" first); thousands
  of "local network" requests in Edge's issues.
- **Found** with an Edge network log the user made (5,785 requests to GLUE Home in 24 s) and a reproduction with the
  user's collection and sync state in Home mode: the page ran a full shared sync of its own (started on opening, before
  it was attached to GLUE Home's engine, which was syncing too: 61 clashes waiting), its own daily backup, a walk of the
  music drive for DJ libraries, and the verdict re-check, all through GLUE Home's disk; after its first sync it never
  answered again.
- **Now:** GLUE Home is the app. The page knows its engine runs the library before the collection opens
  (`engineClient.runs`, `lib.homeRuns()`) and starts none of that work: no sync, analysis, backup, verdict re-check,
  open-time repairs, song info into files or walking for libraries. Duplicates and following DJ libraries move into
  GLUE Home next. The engine feed's loop no longer crashes on an answer without changes. Test: `e2e/homemode.spec.ts`
  "with GLUE Home running, it is the app" (8 sync requests from the page before, none now).

## 2026-10-07 · Shared songs without their copies (GLUE Home 0.59.1, ADR 0161)
- **The bug (found 2026-10-02):** a song of the account's collection could reach another computer with no `copies`.
  There it was taken for that computer's own song with no file: "No file linked" offered to remove it, on every
  device. `e2e/shared.spec.ts` "the desktop's DJ library" showed it about once in seven runs.
- **Why:** a store opened before the collection became shared (another tab, GLUE Home's engine, which keeps its store
  open) saved its own form of the songs over the converted files, and the sync sent them on.
- **Now:**
  - such a store reads `collection.json` before each save, writes nothing once it says shared, and is opened again;
  - a record without copies gets its writer's copy where it's read (the member whose music folder or DJ library it's
    from, else the only member), saved so for the other devices. A song whose writer can't be told stays nobody's.
  - Both stores, the website's and the Rust one (`withCopies` / `with_copies`), held together by the store goldens
    `without-copies` and `without-copies-two`; tests in `tests/sharedCopies.test.ts` and
    `crates/glue-store/tests/outdated.rs`.

## 2026-10-07 · "No file linked" froze the page
- **The user:** opening "No file linked" froze the whole site, until the browser was closed.
- **Why:** the matching (ADR 0124) worked out each song's names again for every pair it compared: 5.2 s for 647 songs
  with no file against 12,353 (a synthetic library of 13,000), more with a real library's. It also ran whole, on the
  page, again on every change to the library: while GLUE Home kept putting analyses in, the page never got to answer.
- **Now:** each song's names are worked out once (`relinkIndex`; the same matches, compared pair by pair with the old
  code on three generated libraries): 527 ms. The page matches a hundred songs at a time and says how far it is, and
  matches again only when the songs it compares (or the pairs refused) changed. Opening the view: 4.2 s → 120 ms
  (`PERF=1 PERF_SIZES=13000`, e2e/perf.spec.ts).

## 2026-10-07 · GLUE Home 0.59.0: its service in its engine, the hidden page removed (ADR 0160)
- **The plan's last batch, E5** ([ADR 0160](../adr/0160-glue-homes-service-in-its-engine.md)): GLUE Home's service is its
  engine's: the status its window and tray show, the Activity list, the timers (the shared sync, the day's backups, a
  moved collection's cache, reminders of events that need music, which computer this is, updates), Start / Stop /
  Restart, the settings acted on, the native engine check. The hidden service window and its modules are gone; GLUE
  Home's pages are its settings window and the drag dock. **The plan (W1, E1–E5) is done.**
- **Nothing should look different.** What was reminded of is kept in GLUE Home's settings now (`reminded`), not the
  hidden page's storage, so a reminder sent today may come once more after the update.
- **Memory:** one WebView renderer fewer, about 40 MB private (80–90 MB working set) on the desktop.
- **Fixed on the way:** a start of the room still waiting for its token when Stop came said "Online" over "Stopped".
- Tests: `service.rs` (the music folders a search keeps), `reminders.rs` (the website's rule), `verify.rs` (moved),
  `tests/room.rs` (a start overtaken by Stop); `tests/homeBundle.test.ts` keeps the store, the sync, ICE and the platform
  layer out of GLUE Home's pages; CI fails on a `service.html` in `home/dist`. GLUE Home's background runs in a page of
  its own in the e2e tests (`__e2e/home.html`); its window's tests open the window; the native check runs on real songs
  analysed by the test engine. The local link test's stand-in no longer copies a received song out of the page for every
  list (it took seconds, and went over the test's wait under load).

## 2026-10-07 · GLUE Home 0.58.0: its first run, a GLUE folder always offered, its window signed in (ADR 0159)
- **The user:** choosing "This computer, with GLUE Home" on a first sign-in never offered a folder for GLUE's data, so
  the library never opened; GLUE Home needs a first-run guide; its window showed the start page and asked for a sign-in
  although GLUE Home is connected ([ADR 0159](../adr/0159-glue-homes-first-run-and-its-window-signed-in.md)).
- **The start page:** the folder step uses GLUE Home's own folder window whenever GLUE Home answers (the page in GLUE
  Home's window has no other, so nothing was offered), "with GLUE Home" is preselected when it answers, and without its
  link there's **Look for GLUE Home again** and a folder in this browser for now. Never a dead end.
- **GLUE Home's window** finds GLUE Home at once and opens on the library, signed in by GLUE Home as this computer: a
  single-use code GLUE Home asks GLUE Cloud for as it opens the window, traded once by the page (GLUE Cloud migration
  0012, `/v1/auth/window-code`, `/v1/auth/window`). Signed out there on purpose, it stays signed out. Signed in with
  GLUE Home not connected, one click connects it.
- **GLUE Home's first run:** a guide at the top of its window: the account, the GLUE folder (found, or **Make a GLUE
  folder in Documents**), the incoming folder, start with the computer, then **Open GLUE library**. A new, empty GLUE
  folder is fine (GLUE sets it up); a folder with other things in it isn't taken as one. Never shown to a GLUE Home set
  up before.
- Tests: `tests/cloud.test.ts` (the window's code), `e2e/homemode.spec.ts` (the window on the library, signed in; a
  first run with no GLUE folder and no browser folder window: both fail on the code before), `e2e/home.spec.ts` (the
  guide), GLUE Home's Rust tests (the new GLUE folder never takes someone else's; the sign-in script).

## 2026-10-06 · GLUE Home 0.57.0: the signaling room and the sessions in Rust (ADR 0158)
- **The plan's E4b, step 2** ([ADR 0158](../adr/0158-the-signaling-room-and-the-sessions-in-rust.md)): GLUE Home's
  engine is in the account's signaling room itself (`room.rs`: the socket over TLS, ping, a new token at 50 minutes,
  backoff, removed and replaced), answers offers through its own connections (glue-rtc), keeps the sessions' rules
  (`sessions.rs`: "Most at once", the same tab replacing its own, Disconnect refusing for an hour), relays candidates
  (those before the answer held), lets go of connections not open in 30 s or gone for 15 s, tells every session what
  it analysed and received, analyses songs received, and learns which computer it is (`identity.rs`, and a browser
  here attaching through the local link). ICE servers: `ice.rs`.
- **Nothing should look different.** One change on purpose: GLUE Cloud answering `/v1/computer` with an error no
  longer clears which computer GLUE Home is on.
- **Without a GLUE folder** GLUE Home is still online and takes songs sent to it (its engine runs over an empty folder
  of its own); a tab's requests are refused until one is chosen, as before.
- **The service page** keeps the status and E5's timers; `cloud.ts` keeps only the pairing; `sessions.ts`, `ice.ts`,
  `identity.ts`, `cache.ts` and five commands are gone. `cloud/smoke-local.ts` stands in for GLUE Home's side of the
  room itself.
- **A race found on the way:** an analysis that finished after the song's info was written into its file (a sync
  brought an edit) put the file's old date back into the library, and that went to GLUE Cloud. Such an analysis now
  takes the new date (the same audio), and an analysis is never put back over a record that moved on. The e2e test
  of a shared collection with no tab open was flaky under load because of it.
- **The window's "waiting for its folder" count** (a network folder not connected) went back to 0 at GLUE Home's
  minutely look since 0.56, which no longer looks through the songs: it's cleared only by a look that counts them again.
- Tests: `crates/glue-engine/tests/room.rs` (a socket and connections stood in for), `tests/engine.rs` (the race),
  `home/src-tauri` `signal.rs` (GLUE Cloud over TLS, `--ignored`: the network). The e2e test engine asks the service
  page to hold its room socket and make its connections (the tests' `routeWebSocket` and `e2e/home-rtc.ts` stand in
  as before), and GLUE Cloud calls `fake.cloud` doesn't answer go to the page's routes. `e2e/home-analyse.ts` is
  gone: the test engine analyses songs received for real.

## 2026-10-06 · GLUE Home 0.56.0: one analysis pipeline inside "songs at a time" (ADR 0157)
- **The user:** GLUE Home's window listed about 30 songs while 8 were analysed; "the analysis process should be
  streamlined … list them once … never read over the limit"
  ([ADR 0157](../adr/0157-one-analysis-pipeline-inside-its-number.md)). Asked about new songs' tags: inside the limit.
- **Now:** a folder added is listed once by the tab, its songs added as not analysed (no tags read there). GLUE Home's
  queue does everything else in its places, in order: songs asked for (a tab, another device), new songs' tags (only
  the tags, written into the library together), the library's songs, then the background thumbnails. An edit queues
  its own songs; the collections are looked through only at start, after a sync and on Restart (they were each time
  songs were added, and every 5 minutes).
- **The window's list and meter can't keep songs that ended:** each job's place is given back however it ends.
- **A real cause of failed songs found on the way:** every write used a temporary file of a fixed name, so two of an
  album's songs analysed together collided on their shared cover ("cannot find the file"), and the song failed, then
  was given up after three tries. Each write has its own temporary file now.
- **Settled:** "GLUE Home freezes while it analyses 50+ songs" was Windows locking the screen (the user).
- Tests: `tests/engine.rs` (never more than the number, reading or analysing; new songs' tags first; the list never
  longer than what runs), `glue-store`'s 16 writers of one file at once; the e2e fake GLUE Home with its engine says
  0.56, so the Home-mode tests go through the new pipeline.

## 2026-10-06 · GLUE Home 0.55.0: the answers to other devices in Rust (ADR 0156)
- **GLUE Home's engine answers the account's other devices** ([ADR 0156](../adr/0156-the-answers-to-other-devices-in-rust.md)):
  songs to play (whole or in parts), mini spectrograms and waveforms, full analyses (made now when asked), covers from
  tags and from cover services, the incoming folder (TO BE SORTED, moving a song into a music folder), the music
  folders, the local link, the analysis. GLUE Home's connections hand each request to `Engine::answer`
  (`crates/glue-engine/src/answers.rs`) on a thread of its own; the service page's `onRequest`, `cache.ts`'s helpers
  and `lookup.ts` are gone.
- **The cover look-up in Rust, held to the website's** (`covers.rs`, `names.rs`): `tests/golden/covers.json`
  records the website's keys, addresses and picks (names in Japanese, Cyrillic, Greek, ligatures, "™"…); the Rust
  replays them.
- **Tests:** `crates/glue-engine/tests/answers.rs` (a real song analysed when asked, its cover, its file; the incoming
  folder; a cover looked up once, refused for good). The e2e stand-in for GLUE Home's connections asks the test
  engine, and the "send songs" test's music folder is the test's own (it was a made-up `D:Music`, which the engine
  would now really move songs into).
- E4b is in two releases: these answers now; the signaling room and the sessions (with identity and ICE) next.

## 2026-10-05 · GLUE Home 0.54.0: the shared sync in Rust (ADR 0155)
- **GLUE Home syncs the shared collections itself, in Rust** ([ADR 0155](../adr/0155-the-shared-sync-in-rust.md)):
  `crates/glue-engine/src/sync.rs` (the website's sync, line for line) and `shared.rs` (GLUE Home's loop: this
  computer's numbers, edited song info into the files, a collection deleted from the account put away). GLUE Cloud is
  called from Rust with GLUE Home's token. `home/ui/sharedSync.ts` is gone.
- **The same calls and the same files as the website's:** `tests/sync.golden.test.ts` records the website's sync
  against GLUE Cloud's real code (a first sync, a push, a merge with a clash, a stale push, a checkpoint, a deletion),
  and `crates/glue-engine/tests/sync_golden.rs` replays it in Rust.
- E4 is in two parts: E4a here, E4b next (signaling, sessions, the answers to other devices, identity, ICE).
- Tests: CI's settings test raced the test engine's settings (now handed to it before GLUE Home's pages hear of them);
  two analysis tests waited on the wrong thing under load.

## 2026-10-05 · GLUE Home 0.53.1: the GLUE window opens from the settings and the tray
- **A white window and GLUE Home frozen** (the user's first try of the window, on 0.53): the GLUE window was built
  inside the settings' "Open GLUE library" command (and the tray's click). On Windows a webview built there deadlocks
  with WebView2. It's built on a thread of its own now. Reproduced and checked on the laptop (a test copy, a throwaway
  library): white before, the site after. It had been so since 0.50; the earlier test opened the window at launch,
  which wasn't affected.

## 2026-10-05 · GLUE Home 0.53.0: the analysis queue in Rust (ADR 0154)
- **GLUE Home's analysis queue is the engine's** ([ADR 0154](../adr/0154-the-analysis-queue-in-rust.md)): which song
  is next, network folders taking turns, retries and giving up, the speed and its suggestion, putting the results into
  the library, all in Rust (`crates/glue-engine/src/queue.rs`). Finding songs and music folders too (`library.rs`).
  The local link answers every request in Rust; the service page no longer handles any.
- **The e2e tests analyse for real:** the test engine runs `glue-audio` on real files. The tests that stood songs in
  with a page-side disk now put them on disk (`e2e/homeDisk.ts`), and the analysis tests run faster (one went from 32 s
  to 12 s).
- **0.52.0 wasn't published:** its macOS build failed the store's tests. The backup made before a repair took its
  zip's file dates from the clock, not from the backup's date, so it wasn't the same bytes on another computer. Fixed;
  0.53.0 carries 0.52's engine too.

## 2026-10-05 · GLUE Home 0.52.0 (not published): the library engine in Rust (ADR 0152, 0153)
- **The engine answers in Rust** ([ADR 0153](../adr/0153-the-library-engine-in-rust.md), `crates/glue-engine`): a GLUE
  tab's edits, the feed of changes, the jobs (removing songs) and the repair of a shared collection are Rust's, writing
  the GLUE folder straight to disk; the backup before a repair is made in Rust too (and read by the website's
  `readBackup`). The service page's analysis and shared sync use the same stores through `engine_cmd`; its JavaScript
  engine is gone.
- **The e2e tests run the real engine:** `glue-engine-test` under `e2e/fakeHome.ts`, built by Playwright's global
  setup (`e2e/engine-build.ts`); the e2e workflow caches its build. Found doing it: a job run with nothing to do told
  the service page it had changed (every 10 s); now only when something ran.
- **`crates/glue-store`:** the website's `CollectionStore` (loading, every kind of change, the bin, removing a song
  from a shared collection, a sync's reload, the stand-in repair, saving), ported to Rust
  ([ADR 0152](../adr/0152-the-library-store-in-rust.md)), with `absorbTracks`, the counts and `writeUnwritten`.
- **The same files, byte for byte:** 7 scenarios run through the TypeScript store (`tests/store.golden.test.ts`)
  and replayed in Rust:
  - plain;
  - shared, from this computer and from a folder that may only read;
  - the repair;
  - damaged files;
  - a sync;
  - a new computer joining.

  Every file after every save matches.
- JavaScript's rules kept: object key order (number-like keys first), `String(x)` for numbers (the engine's own
  number printing fixed too: 12345678901234567000, not its exact digits), `??`, Map order, `localeCompare`.

## 2026-10-03 · GLUE Home 0.50.0: GLUE in its own window (ADR 0151)
- **The library opens in GLUE Home's own window** ([ADR 0151](../adr/0151-the-glue-window.md); the user: "I want a
  desktop app… rather than just opening another browser"):
  - it shows the live site (the user's choice), without the browser around it, with its own taskbar and Dock entry;
  - it remembers its place and size;
  - closing it frees it, while GLUE Home stays by the clock.
- **What a browser did, the window does:**
  - drops reach the page;
  - downloads (exports, backups) go to Downloads and are shown;
  - links to other sites open in the browser;
  - Google's sign-in opens as its popup.
- **The settings:** "Open the library in" (GLUE Home's window, or my browser). `--library` opens the window from a
  shortcut.
- **In the window** the website doesn't offer GLUE Home for download (`inWindow()`).
- Seen working on the laptop (a debug build: the window loads the site).
- **Next:** the engine in Rust (E1–E5 in the plan).

## 2026-10-02 · GLUE Home 0.49.3: the three songs from the desktop, checked against Edge
The user copied the three songs that differed to the laptop. Each was analysed natively and by the website's own code
in Edge (the same `golden` hook as the lossy goldens):
- **"05 - Hello.flac"** (an ID3v2 tag before the stream): with 0.49.1 it's byte-identical to Edge (the thumbnails,
  the waveform, the fingerprint, 13,046,478 samples). Its stored result was older than the fix.
- **"1-01 Donna Lee.mp3"** (a VBR MP3 with 7 frames whose side information claims more bits than the frame has):
  - Symphonia refuses those frames ("invalid main_data offset"), and the engine skipped them, which shifted the rest
    of the song (BPM 112.59 against 112.55).
  - **Fixed:** such a frame is silence for as long as it lasts, so the song keeps its time.
  - Now the same length as Edge's (6,786,696 samples), the same BPM, 0.13% of fingerprint bits different (around
    those 7 frames, which FFmpeg partly decodes).
  - Test: `a_damaged_mp3_frame_keeps_the_time` (it fails without the fix).
- **"Deftones - Nosebleed demo.mp3"** (two recordings joined at 43.02 s, with one stray 32 kHz mono frame at the
  join):
  - natively 9,357 frames, exactly the file's count;
  - Edge decodes one frame more at its start (likely a false frame inside its 919 KB tag), so its fingerprint is
    a third of a step off throughout;
  - the native decode is the right one here, and the verdict ("Fake bitrate") is the same.
- `glue-audio analyse` prints the thumbnails and the fingerprint (base64), to compare with the website's.

## 2026-10-02 · GLUE Home 0.49.2: the check says when the stored result was made
- **The third check (made by 0.49.0, so still exact):** 277 differ, of which 276 are only a key's tuning in its
  16th digit, which 0.49.1 counts as the same.
- **8 songs really differ, out of about 390 compared:**
  - Doin' Time (Wyclef Jean): the ID3v2 FLAC, fixed in 0.49.1;
  - an AAC within 4e-10 (the same in 0.49.1);
  - The Four Horsemen (310 MB): only the key's strength;
  - 5 FLACs with the same length and rate whose loudness differs by about 0.01% and whose fingerprints differ by
    10–100%.
  - **Suspected:** the stored results of those 5 were decoded by the browser (WebCodecs, before GLUE decoded FLAC
    itself in 0.43), not by GLUE's decoder.
- Each check line now carries `storedAt` and `storedEngine`, to tell a stored result's decoder by its date.

## 2026-10-02 · GLUE Home 0.49.1: what the desktop's second check found
- **The second check (0.48, 1,000 songs):** 118 the same, 274 differ, 355 skipped, 2.8 s a song. With the fields
  named:
  - **265 differed only in a key's tuning, in its 15th or 16th digit:** the maths libraries round differently there.
    The check now compares numbers as the goldens do (within 1e-9).
  - **4 FLACs were shorter natively** (by 30–55 ms, a whole number of 4,096-sample blocks): an ID3v2 tag before the
    stream sent them past GLUE's FLAC decoder to Symphonia, which loses the last frame when a tag also follows
    (reproduced). The website had used the browser's decoder for them, at full length.
    - GLUE's FLAC decoder (TypeScript and Rust) now skips an ID3v2 tag before the stream.
    - New golden `tests/fixtures/flac-id3.flac`. The goldens now also check that each FLAC goes through GLUE's own
      decoder.
  - **2 MP3s decode differently** (Donna Lee, and Deftones in the first run: 17–33% of fingerprint bits): not
    reproduced without the files.
- Each check line now says which decoder made it (`decoder`, `flacError`); the engine is 0.2.1.
- `glue-audio analyse` prints the decoder and the frame count.

## 2026-10-02 · GLUE Home 0.49.0: streaming to other devices is native (ADR 0150)
- **GLUE Home's connections to the phone, the laptop and other tabs are Rust's** (`crates/glue-rtc`, webrtc-rs 0.21,
  [ADR 0150](../adr/0150-glue-homes-connections-in-rust.md)):
  - a song's bytes are read from disk and sent in Rust, as are songs sent to this computer;
  - pings, uploads and cache files are answered there too;
  - no song byte crosses JavaScript in GLUE Home any more.
  - The website and the phone don't change: the same messages.
- **Measured on the laptop:** to Edge 21–29 MB/s, from Edge 30 MB/s; browser to browser it was 8.4 MB/s.
- **Found on the way:** webrtc-rs takes messages up to 64 KB unless told otherwise, and the website's frames are 64 KB
  plus their request number: the connections allow 256 KB, as browsers do.
- **Tests:**
  - the protocol between two peers (`crates/glue-rtc/tests`);
  - against Edge (`scripts/rtc-probe.mjs`, in CI on Windows);
  - the e2e tests through a stand-in with the same commands and events (`e2e/home-rtc.ts`);
  - a guard that GLUE Home's pages make no WebRTC connection of their own.

## 2026-10-02 · GLUE Home 0.48.0: DSD, and the songs the browser couldn't decode (ADR 0149)
- **DSD files are analysed** ([ADR 0149](../adr/0149-dsd-analysed-as-its-pcm-conversion.md)):
  - DSF and DSDIFF are converted to 88.2 kHz PCM (96 kHz for the 48 kHz family), the conversion GLUE has always
    advised, and analysed like any other file;
  - their info says the DSD rate, "1-bit", and a finding "Analysed from DSD";
  - DST-compressed DSDIFF isn't decoded yet.
  - Not calibrated on real DSD: DSD's noise shaping will make most read "Genuine hi-res".
- **Songs the JavaScript analysis couldn't decode are tried once more natively**, a failure without `engine`: the 342
  Apple Lossless M4As and the 91 DSF files on the desktop.
- Tests: the fake GLUE Home's `/hello` said version 0.5.0 (its `/connect` 0.37.0), so when `/hello` came first the
  page said "needs GLUE Home 0.12" for a folder that wasn't there (CI on 0.47); a played song is waited for.

## 2026-10-02 · GLUE Home 0.47.0: no audio JavaScript left in GLUE Home (ADR 0147)
- **The rest of GLUE Home's audio work is native:**
  - songs arriving in the incoming folder are analysed by the engine (`analyse_incoming`);
  - a song's cover is read from its tags in Rust, only the tags (`cover_hash`; before, mediabunny read them over the
    bridge);
  - a cover found by a cover service is made into its JPEGs in Rust (`cover_from_image`);
  - a waveform is made from kept details in Rust (`wave_from_details`, byte for byte the website's: in the goldens).
- **GLUE Home's pages are 237 KB now**, with no analysis worker, decoder or mediabunny.
  `tests/homeBundle.test.ts` fails if `home/ui` reaches any of them again, and the GLUE Home build fails on a worker
  in its pages.
- `/home/file` (the local link's song reads for the old WebView analysis) is gone.
- **The native engine check says more** (the desktop's first run, 1,000 songs: 111 the same, 299 differ, 14 only
  native could, 576 skipped, 2.7 s a song): a header that differs names its fields and both values (it said only
  "d: the header differs", on nearly every lossless song), the tag fields (`s.fields`) are compared too, the skipped
  are counted by why, and the window says where `verify.jsonl` is. Two real AIFFs give byte-identical headers natively
  and in JavaScript (`glue-audio header`), so the stored headers are suspected of being older than their results
  (a header follows a tag write's new size and date, not its tags).
- `glue-audio header <file>`: a file's details header, to compare with the website's.

## 2026-10-02 · GLUE Home 0.46.0: GLUE Home analyses natively (ADR 0148)
- **GLUE Home's analysis runs in Rust now** ([ADR 0148](../adr/0148-glue-home-analyses-songs-in-rust.md)): its queue
  hands each song to `analyse_song`, which reads the file from disk (giving way to songs being played), analyses it
  with `crates/glue-audio` on a thread of its own and writes every cache file, the result last. No more reading over
  the local link into the WebView, no browser decoders, no workers for the library.
- The same failures, in the same words: a network folder dropping mid-file, out of time (2 minutes or a second a MB,
  now a deadline inside the engine), a crash on one file: tried again; a song that can't be analysed: saved as
  "Couldn't analyse" with why. The Speed panel's reading/analysing meter is told by the engine.
- Results say `engine: "glue-audio 0.1.0"`; the native engine check (0.45) skips them.
- Tests: the mock stands in with the website's pipeline (`e2e/home-analyse.ts`), built for the e2e server into
  `.e2e-home/`, never into `home/dist`.

## 2026-10-02 · GLUE Home 0.45.0: the native engine complete, and a check against the real collection (ADR 0147)
- **Every output in Rust now** (`crates/glue-audio`): the details (`d/`), the mini spectrogram (`t/`), the waveform
  (`w/`), the fingerprint file (`p/`), the cover (`a/`, `c/`: the picture `coverOf` picks, its hash, EXIF orientation,
  the centre square at 320 and 64 px), the tag fields and the `Analysed` record (`s/`).
- **Lossy files decoded natively** (Symphonia: MP3, AAC-LC, ALAC, Vorbis), trimmed as the browser trims: an MP3 by its
  LAME tag, an Ogg stream by its exact length, an MP4 by its edit list (the priming an AAC skips). Before the edit list
  an M4A came out 32 ms long, with a BPM off by a hair.
- **The same as the website, shown:** lossless files byte for byte (every stored file, on 5 fixtures and the demo).
  Lossy files against Edge's own analysis of them (`e2e/golden.spec.ts`, `GOLDEN=1`, into `tests/golden/<file>`): the
  thumbnails, waveforms and fingerprints identical too, BPM, key and verdict the same. ALAC gives what FLAC gives for
  the same audio. Test files: `tests/fixtures/lossy` (`scripts/lossy-fixtures.mjs`, 4.3 MB).
- **`glue-audio analyse | bench`**, a command line for the engine (`cargo run --release --bin glue-audio`): 16 test
  files in 2 s on the laptop.
- **GLUE Home 0.45.0, Activity › Native engine check:** analyses a random sample of the songs GLUE Home analysed
  again, natively, saves nothing, and compares (`verify_song`): the same, close (a lossy file within ADR 0147's
  limits), differ, failed natively, or only native could (the ALAC M4As). Each song's outcome goes in GLUE Home's
  cache, `library/x/verify.jsonl`. The service page still analyses.
- Not native yet: Opus (none in the collection) and HE-AAC (B5), DSD (B5).

## 2026-10-02 · GLUE Home 0.44.0: the native analysis engine, first part (ADR 0147)
- **`crates/glue-audio`**: GLUE's analysis in Rust, for GLUE Home ([ADR 0147](../adr/0147-glue-home-analyses-natively.md);
  the user: no JavaScript for audio in the desktop app). This first part covers lossless files: the container parser
  and clues, GLUE's FLAC decoder, WAV/AIFF samples, the stats, the spectrum, tempo and key, the verdict (every finding's
  wording), the summary, the fingerprint and the demo.
- **The same results as the website**, shown: `tests/golden` holds what the TypeScript makes on the lossless fixtures and
  the demo (BPM 119.82, E major, "Transcoded"); the Rust engine matches all of it (text identical, numbers within
  1e-6). The golden test fails when the JavaScript analysis changes without regenerating them.
- **JavaScript's maths, measured:** `libm` is within 2 ulp of V8's `Math` on every input grid the analysis uses
  (`scripts/jsmath.mjs`, `tests/jsmath.rs`); `toFixed`, `Math.round`, number-to-string, `ToInt32` and `trim` are
  JavaScript's own.
- **GLUE Home 0.44.0** links the engine and tests it (not used yet); `panic = "unwind"`, so a crash on one broken file
  can't end GLUE Home once it analyses natively; the engine at full optimisation. CI runs its tests and clippy on
  Windows and macOS.
- The clipped-passages count is always written 12,345 (`toLocaleString('en-US')`), not in the computer's locale.
- **Found on the way** (the user's collection): 342 M4A files fail today ("It couldn't be decoded": Apple Lossless the
  WebView can't decode), and 91 DSF; the native engine is to analyse both. No Opus or HE-AAC in the collection.
- **The laptop builds GLUE Home now:** Visual Studio's C++ workload, and Rust in `C:\Work\rust` (the work laptop's
  policy blocks programs under `%USERPROFILE%\.cargo`).

## 2026-10-02 · The library in parts by concern
- **`src/lib/library.svelte.ts`**, 1,567 lines and the code map's top hub, is now its state (about 200 lines) and eight
  parts in `src/lib/library/` (130–240 lines each): `glueFolder`, `profiles`,
  `collections`, `folders`, `djLibraries`, `edits`, `files`, `analysis`
  ([ADR 0146](../adr/0146-the-library-in-parts-by-concern.md)). `lib` and its API are unchanged.
- Done by a script over the TypeScript syntax tree (members moved whole, `this: Library` added, each part's own
  imports); every method and field compared with the old one (none differs). Misplaced comments put back.
- **Found on the way:** regrouping the fields made a sync race show in an e2e test about 1 run in 7, so they keep their
  order. The race: a song of the shared collection reaching the laptop without `copies` (an unlinked rekordbox
  record still in the local form) shows there as having no file, and the "no file" bar offers to remove it.
  Not fixed yet (handoff).
- **Not this change:** `shared.spec.ts` "the account's collections" fails about 1 run in 3 on the laptop before it too
  (checks the desktop's backup once, without waiting).

## 2026-10-02 · One rule for the same name (GLUE Home 0.43.2)
- **Five rules → one** ([ADR 0145](../adr/0145-one-rule-for-the-same-name.md), `src/core/library/names.ts`): Duplicates,
  No file linked, joining a collection and the cover look-up each judged names their own way (from the code map).
  - `songName` (Duplicates, No file linked): accents, "&" and "and", […] parts, featuring credits and (…) parts that
    only name the release ("Album Version", "Remastered 2009", "Single Version / Mono", "1909-34") left out; other (…)
    parts kept ("Live at Hyde Park", "BBC Session", "Remixed by …"). `fold` (joining): letters and digits of any
    script. `bare` (covers): every bracket left out.
  - Fixed on the way: "Feather" no longer loses its title to "feat."; a name in another script is no longer empty
    (joining gave every such song the key `a||`); "Paul Simon, Art Garfunkel" and "& Art Garfunkel" stay one artist.
- **Probable duplicates by name** (`nameGroups`, pure, in `duplicates.ts`): a name's songs are split into copies of
  one version within 3 s of each other. Before, a song stayed in its name's group with any twin of its own length,
  so "Revolution 909", its remix and its a cappella were one group.
- **No file linked:** a song is compared through the rarest title word another song has; a word no other song had
  ("INGOT_HM": "hm") left it with nothing to compare.
- **Measured on the user's collection** (the laptop's copy, 18,663 songs, read only; before and after):
  - probable groups 1,531 → 1,617 (3,757 → 4,023 songs): the new ones are almost all one recording under a release
    label; groups that mixed versions or lengths ("When We Dance": the 258 s edit with the 360 s mix) are split;
  - joining: two more pairs ("Frankie & Johnny" / "And", "Us & Them" / "And");
  - No file linked: 2 suggestions (51 %, 58 %) for the 11 songs with no file, where there were none;
  - the user's 13 ignored, 2 confirmed and 6 chosen-best groups: untouched.
- The cover look-up's keys change for names with "&", "and" or another script: those albums are looked up once more.
- Help: Duplicates says what counts as the same name. Tests: `tests/names.test.ts`.

## 2026-10-02 · Test browsers out of Alt+Tab; the sync's time shown; shared helpers (GLUE Home 0.43.1)
- **Alt+Tab's ghosts** ("GLUE Home service" ×4, "GLUE Home", "GLUE · Global Library…", one untitled; choosing one did
  nothing) on the laptop, with no GLUE Home installed:
  - **What they are:** Edge's tabs, handed to Windows' Alt+Tab (WindowTabManager, Edge's `msWindowTabManagerPublic`),
    from the e2e test browsers. They show the page's icon and no preview. No window or process behind them was left
    (checked with EnumWindows and the process list); Explorer kept them, and it had run since 2026-09-24.
  - **Not reproduced with today's Edge** (154.0.4258.48, installed 2026-10-01, after the laptop's last test run):
    test browsers closed, killed, with persistent profiles or short-lived contexts left nothing.
  - **Now:** every test browser runs without Edge's Windows integration: `msWindowTabManagerPublic` and
    `msWindowsUserActivities` off (`e2e/launch.ts` `EDGE_ARGS`: the config, `launch`, the perf test, the homepage
    capture). Edge keeps only the last `--disable-features`, so Playwright's own list is read from it and carried
    along (checked on `edge://version`: its 15 and the 2).
  - **The ones there now** go when Explorer restarts (Task Manager › Windows Explorer › Restart, or signing out).
- **"Syncing…" for a while on the laptop**, though the sync looks quick (the analyses come through the session
  first): where the time goes, measured before changing anything. The chip's tooltip says what the last sync took
  (saving first, from GLUE Cloud, to it, reading the files it wrote, the rest; "every file" every 30 minutes; how many
  ran back to back, which shows as one long "Syncing…"); a sync over 2 s also says it in the console. `syncShared` returns `ms` (pull, push).
- **Helpers in one place** (from the code map, 2026-10-01):
  - `sha256` (`src/core/hash.ts`) for the sync engine, GLUE Home's look-ups, the cover worker and GLUE Cloud;
  - the ICE servers' cache (`src/core/ice.ts` `iceCache`) for the website and GLUE Home, each asking with its own
    credential. The website's asked again for every connection when an answer had no `ttl`;
  - `getWorker` renamed `analysisWorker` and `interopWorker` (three files had one; stems' stays a method).

## 2026-10-02 · GLUE Home 0.43.0: FLAC decoded by GLUE; the laptop's missing songs; the console's errors
- **7 songs "analysing" for ever** ([ADR 0144](../adr/0144-flac-decoded-by-glue-and-a-song-given-up-on-says-so.md)):
  John Coltrane's *Blue Train* (24-bit/192 kHz FLACs, up to 543 MB) and two more failed 3 times each in GLUE Home,
  which then stopped trying without saving anything. Edge's decoder stalled on them, the page decoder refused them,
  ffmpeg gave nothing: 17 MB of zeros sit before their first frame.
  - GLUE decodes FLAC itself now: the fixtures match ffmpeg, the two big files match their own MD5; *Blue Train*
    decodes in 27 s and is analysed in 75 s.
  - A song gets 2 minutes or a second a MB; one given up on is saved as "Couldn't analyse", with why.
- **The laptop without the desktop's network-folder songs** until the collection was opened again
  ([ADR 0143](../adr/0143-a-sync-takes-in-what-it-wrote-and-looking-for-glue-home-needs-a-reason.md)): a sync that
  failed after pulling, or a collection opened again meanwhile, left the pulled files unread. Now what a sync writes is
  read in whatever happens; GLUE Home's engine too.
- **Dozens of `127.0.0.1:4740x/hello` errors in the laptop's console:** it looked for a GLUE Home on itself every
  15 s. Now only when one of the account's may be there; otherwise once.

## 2026-10-02 · Waveforms: a row on screen always gets its own
- **The user:** after a few jumps down the list with the scroll bar, a block of 5 or 6 rows had no waveform for
  10–15 s; the song's page and back loaded them at once
  ([ADR 0142](../adr/0142-a-row-on-screen-always-gets-what-it-asked-for.md)).
- **The cause:** a song's track changing on screen (its cover found, the engine's feed) made its cell "leave and come
  back", which cancelled the waveform it was waiting for, and nothing asked again.
- **Now:** rows are held by the song's id, and what a cancel took is asked again when the row is back. Covers too.
  Two unit tests replay it.

## 2026-10-02 · GLUE Home 0.42.2: songs get their own port; a read looks up only its folder
- **The user:** on 0.42.1, the first song after opening GLUE (a WAV on F:) took 34 s; the next ones started at once,
  a NAS song in under 2 s ([ADR 0141](../adr/0141-songs-get-their-own-port-and-a-read-looks-up-only-its-folder.md)).
- **Measured:** the same WAV through the local link played in 0.4 s from a browser of its own. F: is a hard disk
  that Windows turns off after 20 minutes. Every file read resolved each of the 21 music folders until one matched,
  the NAS's among them, and the songs shared the browser's 6 connections to GLUE Home with everything else.
- **Now:**
  - songs played go to a port of their own on GLUE Home (`playPort`), with 6 connections nothing else uses;
  - a read resolves only its own folder, and each folder's name on disk is remembered;
  - the e2e stand-in listens on both ports, and the Home-mode test checks songs go to the songs' port and covers
    don't.

## 2026-10-02 · GLUE Home 0.42.1: a song played pauses the analysis's reads
- **The user:** "much much better", but the first song played took about 30 s to start; would a socket help the
  stream? ([ADR 0140](../adr/0140-a-song-played-pauses-the-analysis-reads.md))
- **No:** the player streams over HTTP ranges. The time went to the NAS: the analyses already running read on, about
  30 s each, and only new ones waited.
- **Now:** every piece of a song read for playing (here or streamed to a device) marks "playing now". The analysis's
  reads wait while it's fresh (3 s), and carry on when the player's buffer is full.

## 2026-10-01 · GLUE Home 0.42.0: a socket for the background loads; the list stays put
- **The user's report:** scrolling into a part not loaded yet, the songs on screen changed 5–7 times before
  settling, even with the analysis paused
  ([ADR 0139](../adr/0139-a-socket-for-background-loads-and-a-list-that-stays-put.md)).
- **The cause:** as rows loaded, songs just above the screen left or joined the list (one row per song, failed
  analyses left out), shifting everything below. Reproduced in `e2e/scroll.spec.ts`.
- **The list stays put:** the song at the top of the window keeps its place when the list changes by itself, in
  every view; only the user moves it.
- **The socket (the user's idea):** GLUE Home 0.42 has a WebSocket on 127.0.0.1 for the page's background loads
  (spectrograms, waveforms, details, the analyses' results).
  - Any number at once on one connection, numbered.
  - A row that scrolls away cancels its read.
  - The browser's connections are left for playing; older GLUE Homes use HTTP through the gate.

## 2026-10-01 · GLUE Home 0.41.6: what you ask for goes first
- **The user's report:** analysing a NAS folder of 24-bit FLACs, 2 songs a minute at 10 MB/s; the page lost its
  direct link again, and clicking 3 or 4 songs in a row broke playing
  ([ADR 0138](../adr/0138-what-the-user-asks-for-goes-first.md)).
- **Measured:** GLUE Home answered in 4–87 ms, but the page had used up the browser's 6 connections to it (the
  analyses' results 20 at a time, the rows' pictures, the status poll piling up). The NAS gave 47–74 MB/s to plain
  reads while GLUE Home got 10.
- **The page:** background requests to GLUE Home's cache go through a gate, 3 at a time, a song page's first; the
  status poll runs one at a time.
- **GLUE Home:**
  - while a song plays (here or streamed to a device), no new analysis beyond 2;
  - it reads songs whole from its own local link in 1 MB steps, not 4 MB at a time through Tauri.
- **Next:** a dedicated socket for the thousands of spectrograms, waveforms and covers (the user's idea).

## 2026-10-01 · GLUE Home 0.41.5: this computer is never a remote session
- **The user's report:** while analysing, the desktop's page kept losing its direct link, and the iPhone couldn't
  connect; stopping the analysis fixed both ([ADR 0137](../adr/0137-this-computer-never-a-remote-session.md)).
- **The page:**
  - drops the direct link only when GLUE Home doesn't answer twice (3 s, then 5 s), not once in 1.5 s behind its
    other requests;
  - never opens a remote session to this computer's own GLUE Home.
- **GLUE Home** lets its own computer's browser in always; "Most at once" counts other devices only.
- **Measured after, with the analysis running (24 at a time, network at 4):** the desktop kept its link and the iPhone
  streamed. GLUE Home answered in 2–4 ms, used about a quarter of the machine, and the network ran at 185 Mbit/s of
  a gigabit link. The cause was the impatient link check and the fallback session, not the processor or the network.

## 2026-10-01 · GLUE Home 0.41.4: the speed as a panel
- **The user:** a meter rather than a line of text, like the website's admin stats (ADR 0136).
- **GLUE Home's window, Activity › Speed:**
  - tiles: songs a minute (with a chart of the last ten minutes), MB/s from this computer's drives, MB/s from
    network folders;
  - **Places in use:** the songs running now, reading (orange) or analysing (green), from `cache.steps`;
  - **A song's time:** the same split, on average;
  - the suggestion underneath.

## 2026-10-01 · GLUE Home 0.41.3: the analysis speed shown, the limits yours
- **The user:** the network cap shouldn't come from their NAS; leave it selectable and show stats instead
  ([ADR 0136](../adr/0136-analysis-limits-are-the-users-with-speed-shown.md)).
- **"From each network folder at a time"** in GLUE Home's window: No limit (unless set), or 1 to 16.
- **Speed** over the last two minutes: songs a minute, MB/s from this computer's drives and from network folders,
  and a song's time to read and to analyse.
- **A suggestion when one stands out:** fewer at once from network folders when reading them takes most of the
  time; more at a time when the processor has room; fewer when there are more than processors.

## 2026-10-01 · GLUE Home 0.41.2: analysing around a network folder
- **The user's report:** the tab's and GLUE Home's "left" counts differed by 20–30; "Reading tags… 0/9807" sat
  still; with 24 songs at a time the processor stayed under 60%
  ([ADR 0135](../adr/0135-analysis-around-network-folders-and-tags-by-glue-home.md)).
- **Measured on the desktop:** the NAS reads 12 MB/s (one file) to 24 MB/s (eight), and its songs average 59 MB.
  The network is the limit for that folder, not the processor.
- **One "left":** queued plus running, in both. GLUE Home's window says "Analysing 24 at a time · N left".
- **A network folder's songs take turns,** 4 at a time each; the other places go to local songs.
- **Tags:** GLUE Home reads only the tags of new songs, 200 a request, 8 files at a time (`/fs/read-tags`), instead
  of the page reading 512 KB of each one at a time. The count moves as they come.
- **Help:** GLUE Home › How fast it analyses.

## 2026-10-01 · GLUE Home 0.41.1: network folders
- **The user's report:**
  - on Windows, dropping a network folder took about 10 s before GLUE Home's dialog, with nothing on screen;
  - on a Mac, + Folder on a network folder failed ("Can't scan Música: Bad Path")
  ([ADR 0134](../adr/0134-network-folders-found-quickly-and-read-past-odd-names.md)).
- **Mac:**
  - GLUE Home refused names with `:` or `\` (fine on macOS: "Track 1/2" in Finder is `Track 1:2`), and one such name
    failed the whole scan. Now allowed except on Windows;
  - a scan skips what it can't read, says how many, and keeps those songs as they were.
- **Dropped folders:**
  - GLUE Home looks for 5 s (was 25), then asks;
  - the page says "Looking for "Música"…", then "Choose it in GLUE Home's window".
- **CI:** GLUE Home's Rust tests now run on Windows and macOS.

## 2026-10-01 · GLUE Home 0.41.0: a session per device
- **The user's request:** one private, secure session from the laptop to the desktop, opened at sign-in, for a
  real-time conversation instead of separate calls, with a configurable maximum
  ([ADR 0133](../adr/0133-a-session-per-device-with-glue-home.md)).
- **The session:**
  - each device's tab keeps one session with each of the account's other GLUE Homes, opened at sign-in;
  - a heartbeat every 15 s, reopened when it drops;
  - requests, playing and songs sent all go through it (songs on their own channel, same connection).
- **In GLUE Home:**
  - "Devices connected" lists them, with Disconnect (refused for an hour);
  - "Most at once" sets the maximum (5): a new device when full is told so;
  - the same tab reconnecting replaces its own session.
- **Real time:**
  - GLUE Home tells every session when songs are analysed: rows' waveforms and a song page waiting for its analysis
    show at once, with no asking again on a timer;
  - it tells when TO BE SORTED changes: the 30 s check becomes 5 minutes.
- **Older GLUE Homes** are used as before.
- **Help:** GLUE Home › Devices connected.

## 2026-10-01 · GLUE Home 0.40.2: connections bounded
- **The user's report:**
  - the laptop couldn't connect to the desktop at all ("Desktop: no addresses; new"), so no waveforms and no
    playing;
  - the iPhone's song pages said "The connection closed".
- **The cause** ([ADR 0132](../adr/0132-connections-to-glue-home-are-bounded.md)):
  - every failed connection left a half-made one in GLUE Home;
  - at 500, the most a page can hold (measured), GLUE Home answered nobody new;
  - ADR 0131's retries made it come within hours.
- **GLUE Home:** set-ups not open within 30 s are let go, at most 20 at once, and an offer it can't take is answered.
- **The website:**
  - says "bye" when it gives up on a connection;
  - waits 5 to 60 s before connecting again for background asks (row thumbnails, covers);
  - playing and song pages try at once.

## 2026-10-01 · The first screen's waveforms load without scrolling; shared helpers
- **The user's report:** on the laptop, the first screen's waveforms often didn't load until scrolled away and
  back ([ADR 0131](../adr/0131-rows-on-screen-ask-until-answered.md)).
- **The causes:**
  - an ask to the other computer that failed (its link still opening) was taken as "none", retried after 8 s, and
    only for rows still on screen;
  - covers marked a failed batch "tried" for the whole session.
- **Now:**
  - one helper, `src/lib/onScreen.ts`: rows on screen, and asking again;
  - "couldn't ask" is asked again soon (1, 2, 4… 15 s) while the row is on screen;
  - "none there yet" is asked again later, or at once when the row comes back;
  - a row that scrolls away cancels its retry;
  - the margin stays 12 rows each way.
- **Found with the code map** (function names defined in several files), and folded:
  - the " (2)" copy-name rule: `core/transfer.ts` `firstName`, used by TO BE SORTED and by the joining of copies;
  - drag-out file names now use `transfer.ts`'s `safeName`, which also avoids Windows' reserved names.

## 2026-10-01 · A song on two computers is one song
- **The user's report:** a song added on the laptop and sent to the desktop was two songs there, one per computer,
  shown as duplicates ([ADR 0130](../adr/0130-same-file-on-two-computers-is-one-song.md)).
- **The cause:** the desktop's scan of its incoming folder made every new file a new song, never asking whether
  another computer already had it.
- **Now, in a shared collection, the same file (size, and name or "Name (2)") on two computers is one song** with a
  copy on each:
  - a scan makes it this computer's copy of the other's song (`applyScan`, `store.addCopy`);
  - pairs made before are joined when a collection opens and after a sync (`joinCopies`), with the row's
    analysis, playlists, rating and notes. More than 10 at once are backed up first.
  - the older song stays, joined by the computer whose song goes, so two computers never drop each other's.
- **Help:** duplicates and devices say so.
- **Code map:** a doc edited between `graph_docs.py prepare` and `finish` is no longer marked read (nor cached
  under its new content); the next refresh reads it again.

## 2026-10-01 · The code map's docs kept current; its view on the site
- **Every session that changes docs refreshes them in the graph** before its commit
  ([ADR 0129](../adr/0129-code-map-docs-every-session.md)):
  - `scripts/graph_docs.py prepare` → one subagent per batch → `finish`, which merges, clusters and publishes;
  - not through the 41 KB skill; only the changed docs are read.
- **`vault/log/` is out of the graph:** it changes every session and is read directly.
- **Code tied to its decisions:** the code's "ADR 0124" comments link to the ADRs (about 450 edges), and ADRs are
  labelled by their titles (`graph_docs.py link`, also in CI).
- **The graph's interactive view** is at https://joaopmanso.github.io/glue/graph/, copied from the branch `graphify` by
  the site's deploy.
- **graph.yml publishes with a lease,** so it never overwrites a docs refresh published while it ran.

## 2026-10-01 · The code map built on GitHub; the colleagues' rules
- **Built for every push to `main`** ([ADR 0128](../adr/0128-code-map-built-on-github.md)):
  - `.github/workflows/graph.yml` updates the code part on top of the last graph and publishes it to the branch
    `graphify` (one commit, replaced each time);
  - `node scripts/graph.mjs fetch` / `publish` (git only);
  - a Claude Code session-start hook fetches it when a computer has none.
- **Usage rules** (CLAUDE.md, from colleagues):
  - `affected --depth 2` before planning; `god-nodes`, `explain`, `path`;
  - distinctive labels; never `query`; never the 41 KB skill to answer questions.
- graphify's own hook (a "MANDATORY: run graphify query" note on every Bash call and Read) is replaced by one line
  before Grep and Glob.
- The SQL migrations are in the graph now (the `[sql]` extra).

## 2026-10-01 · A map of the code for coding sessions (graphify)
- **graphify** ([ADR 0127](../adr/0127-graphify-code-map.md)), a developer tool, not part of GLUE:
  - a knowledge graph of the code (tree-sitter) and the vault and help (one semantic pass): about 4,200 nodes,
    10,600 edges, 185 named communities;
  - sessions ask it before grepping (`graphify explain` / `path` / `query`), to read less to find things.
- **How it's set up:**
  - built per computer into `graphify-out/` (git-ignored);
  - a git hook rebuilds the code part after each commit; docs reach it with `/graphify . --update`;
  - `.graphifyignore` leaves out frozen, generated and binary files;
  - in git: the skill in `.claude/skills/graphify/`, nudge hooks in `.claude/settings.json` (they do nothing
    without graphify) and a "graphify" section in CLAUDE.md.
- **The laptop isn't set up yet:** steps in the handoff.

## 2026-10-01 · Gluey can hide; "What's this?"; GLUE Home in the tours; the homepage's pictures full size
- **Gluey's button can be hidden:** right-click him › Hide Gluey, or "Show Gluey's button" in "Who's using GLUE?".
  Kept once per person like the rest (`guide.hide`, the newer choice wins). Hidden, there are no tips or offer;
  Help stays at the top, and tours still run when asked.
- **"What's this?"** at the end of the right-click menus runs Gluey's tour of that part: Library views (Duplicates,
  No file linked, the quality views), sidebar sections, playlists, tags, music folders, DJ libraries, songs,
  columns, filters, devices.
- **GLUE Home in the tours:** the first tour has a GLUE Home stop. The GLUE Home and devices tours point at the
  Devices panel (left, when signed in) and its "+ GLUE Home", which downloads the app and shows a code to type into
  GLUE Home's window. A stop can name alternatives (`pair-home|devices`: the account button when not signed in).
- **The homepage's pictures:** each chapter's pictures are full size, side by side to scroll through (arrows, dots,
  a caption, swipe, ← →); the small ones were too small to read. Recaptured without Gluey, and the duplicates picture
  is now the whole page.

## 2026-10-01 · A new homepage
- **The homepage, rewritten** ([homepage](../features/homepage.md), ADR 0126 batch 3):
  - shorter and current, introduced by Gluey;
  - "How it starts" in three steps, with what you need;
  - four chapters: every DJ app; quality, duplicates and No file linked; Prepare, the builder and the calendar;
    every device, the phone;
  - "More in the help" links, and an ending with Gluey.
- **Media recaptured** from the current app: No file linked, Prepare, the calendar and the phone are new. Unused
  media is gone (1.9 MB, from 4.6). The demo library has "removed duplicates" for No file linked; the capture keeps
  Gluey quiet and brings the DJ library's playlists in on demand.

## 2026-10-01 · Gluey's help centre and a tour per feature (GLUE Home 0.40.1)
- **Help** ([ADR 0126](../adr/0126-gluey-tours-and-help.md)):
  - 18 articles, one per feature, searchable;
  - in Gluey's panel (bottom right of the library) and as a page, `#/help` ("Help" in the top bar; the phone's
    More; a "Help" link in GLUE Home's window);
  - it works before anything is set up.
- **A tour per feature,** run with "Show me": the library, adding music, DJ libraries, quality, a song's page,
  Prepare, playlists, duplicates, No file linked, the calendar, GLUE Home, devices, analyse a file, themes.
- **Tips:** the first time Duplicates, No file linked, Lower quality, Browse, the Calendar or Prepare opens, Gluey
  says one line, with "Show me". Once per person; "Gluey's tips" in his panel turns them off.

## 2026-10-01 · Gluey, and his first tour (GLUE Cloud migration 0011)
- **Gluey, the glue stick, shows new people around** ([ADR 0126](../adr/0126-gluey-tours-and-help.md)):
  - a one-minute tour on their first login (the library views, adding music, the analysis, a song's page,
    playlists, devices, where help is); four stops on a phone;
  - never again on another device: what's seen is kept in the browser, the GLUE folder and the account (new
    `users.guide`, `PATCH /v1/me/guide`), merged as a union;
  - people from before Gluey get an offer instead;
  - "Take the tour again" is in "Who's using GLUE?"; Gluey's button (bottom right) has the tours.
- Next: the help centre with a tour per feature, then the new homepage.

## 2026-10-01 · The newer look wins
- **A theme or dark/light chosen just before a reload stays.** The GLUE folder's look always won over the browser's
  on opening, and the folder's copy is saved a moment after the choice: a reload in between brought the older look
  back (CI's themes test failed on it). Each choice now carries its time (`appearance.at`, pref `lookAt`), and
  the newer of the browser's and the folder's wins.
- **The e2e suite's slowness and flakiness of 2026-09-30/10-01** (12–13 min, 1–3 random failures a run, then no
  browser starting at all) was the desktop's Desktop Window Manager leaking memory (41 GB, 0.6 GB free). After a
  restart: 90 passed in 5.9 min.

## 2026-10-01 · A dropped song is analysed with GLUE Home running (GLUE Home 0.40.0)
- **A song dragged onto the library is found by GLUE Home**
  ([ADR 0125](../adr/0125-dropped-songs-placed-by-glue-home.md)). The browser never says where a dropped file is, so
  with GLUE Home running such a song was "added on its own": GLUE Home couldn't read it, and the tab left all
  analysis to GLUE Home, so it was never analysed. Now:
  - GLUE Home finds it by name and size, in the collection's music folders first;
  - in a music folder, it's that folder's song again; elsewhere, GLUE Home keeps its path and analyses it;
  - if GLUE Home can't find it, the tab analyses it itself.
- **"Waiting to go into the library" no longer cycles:** GLUE Home's background cache-filling isn't counted there, and
  an analysis the library already has isn't written (and synced) again.

## 2026-10-01 · "No file linked" finds the songs in your library (GLUE Home 0.39.1)
- **"No file linked" is a matching page** ([ADR 0124](../adr/0124-no-file-songs-matched-and-linked.md)). An Engine DJ
  import's playlists named duplicates removed since; most of those songs are in the library.
  - Each song with no file shows its likely match, with a certainty from title, artist, length, file name, album
    and size, and why.
  - "Link", "Not this one", another candidate, or a certainty filter with "Tick all shown" and "Link N…". Doubtful
    matches (another version, another artist, two as good) are left out of a bulk link unless included.
  - A linked song takes the playlist places, rating, notes and cues, and keeps the DJ library's record, so Engine
    DJ's next read doesn't bring the song with no file back.
  - "Show them as a list" gives the usual table.
- GLUE Home 0.39.1: the same song format (its engine keeps a linked record per computer in a shared collection).

## 2026-10-01 · Network folders that come and go; errors that say what's wrong (GLUE Home 0.39.0)
- **A music folder that can't be reached is away, not gone**
  ([ADR 0123](../adr/0123-music-folders-that-come-and-go.md)). A tester's Mac has all its music on network folders
  over Wi-Fi:
  - songs in an away folder are no longer marked missing by the analysis (saved and synced, for every song looked
    at);
  - GLUE Home leaves them for later instead of failing them (and no drive search);
  - their song info waits instead of failing (said once, tried again every 3 minutes);
  - a rescan that finds an empty folder where songs were keeps them;
  - a read that drops mid-file is tried again, never kept as "couldn't analyse".
- **Errors say what's wrong:** "needs GLUE Home 0.12" showed for any music folder GLUE Home couldn't reach. GLUE Home
  now says why: not reachable, or not allowed by macOS's privacy settings. Its window also says why analysed songs
  wait to go into the library.

## 2026-10-01 · Stop stops GLUE Home; a dropped folder is analysed (GLUE Home 0.38.0)
- **A folder dropped onto the library, with GLUE Home running, is analysed**
  ([ADR 0122](../adr/0122-stop-stops-everything-dropped-folders-found.md)). The browser never says where a dropped
  folder is, so GLUE Home searched every drive for it, once per song, and never kept the answer: nothing was
  analysed until the user quit GLUE Home. Now:
  - GLUE Home finds a dropped folder when it's dropped (its name and a song in it) and keeps it; its folder dialog
    asks if it can't;
  - it searches for any music folder once, not per song, and remembers what it finds.
- **A folder inside a music folder isn't added again** ("2025" inside "Music Collection"): its songs are there.
- **Stop stops everything:** offline, no analysis, sync or writes, and the local link answers only GLUE Home's
  windows, so GLUE in the browser carries on by itself as if GLUE Home were quit. Start goes back; Restart also
  starts the engine and the analysis over. (Stop only went offline for other devices.)

## 2026-10-01 · Engine DJ's databases on several drives are one found library
- Engine DJ keeps a database on every drive it's used with; the user's desktop has three (`C:\Users\…\Music`,
  `F:\`, `G:\`), listed as three "Engine DJ library" entries. GLUE already makes one source of an Engine DJ set, so
  "DJ libraries found" now shows one entry for it ("+ 2 more drives", the paths in its tooltip), led by the file GLUE
  Home follows (else the biggest). Add reads every database together (`combineEngine`); × takes the whole set off.

## 2026-09-30 · A found DJ library is listed once, and can be taken off the list
- **One entry per DJ library file.** The user saw one Engine DJ `m.db` four times under "DJ libraries found": the same
  file was reached by several ways (a music folder, the GLUE folder, remembered "Look in…" places, GLUE Home's followed
  libraries), each listed as its own. Entries that are the same file (the browser's `isSameEntry`, or the same app,
  name, size and date on GLUE Home's disk) are one now; the entry an import came from is kept.
- **× next to Add** takes a found library off the list, whichever way it's found again (`meta.djDismissed`, synced
  with the collection). "+ Import" still imports it by hand.

## 2026-09-30 · A main music folder for duplicates
- **Optional main music folder** ([ADR 0121](../adr/0121-main-music-folder.md)): right-click a music folder › "Make it the
  main folder", or pick it on the Duplicates page. Among duplicates, its copy is the one kept and shown, after grade
  and lossless (a lossless copy elsewhere still beats an MP3 in the main folder). The sidebar marks it "main".

## 2026-09-30 · One copy shown and used; Duplicates in bulk; one GLUE Home build per change
- **Only the best copy of a song shows and is used** ([ADR 0120](../adr/0120-one-copy-shown-and-used.md)): "Lower quality",
  "Not analysed yet", "Couldn't analyse" and "No file linked" leave out the other copies (the sidebar counts too).
  Playlists, imports and DJ lists show the best copy, and every playlist is rewritten to use it whenever duplicates
  change (an imported playlist too). "Use in playlists" is "Make it the best".
- **Duplicates in bulk:**
  - filters by type (by sound, marked by you, confirmed, probable) and by certainty (each group has a %);
  - "Tick all shown";
  - a bulk removal sets aside groups whose copies may be different versions (a version word in a title or file
    name, lengths more than 3 s apart, other artists) unless you include them.
- **Duplicates' rows line up:** the best copy is outlined, and its "Best copy" label takes the place of the button.
- **GLUE Home builds once per change:** a push to main with a new version publishes the release itself; no tag
  and no second 6-minute build.

## 2026-09-30 · Content beyond a wall is lossless; phones hide failed songs; scrolling loads what's on screen (GLUE Home 0.37.3)
- **"Caution: steep top end, with content beyond" is "Lossless" now**
  ([ADR 0119](../adr/0119-content-beyond-a-wall-is-lossless.md), superseding 0118). Content above the wall that follows
  the music, and a band under it that doesn't keep switching off (under 12 % of the loud moments), mean a lowpass in
  the master, not a lossy encoder. That covers 136 of your songs (Kame.wav, Dead Stylus.wav…). Checked on 10 of them
  and on 10 "Transcoded" songs, which stay transcoded. The note stays.
- **Fixed: on the laptop and the phone, songs that failed on the desktop showed in the library as "Not
  analysed"** (and "Not analysed yet" said 0). A song that failed for good on the computer that has it is under
  "Couldn't analyse" on every device.
- **Scrolling a big library:** Overviews and covers load newest first, and a row that scrolls away drops what it
  asked for (its file read, its place in the next batch from another computer's GLUE Home, its retries). A jump
  down the list loads the rows you land on at once, however many jumps came before.

## 2026-09-30 · A home master's steep top end is lossless; the analysis bar shows GLUE Home's queue (GLUE Home 0.37.2)
- **Fixed: a home master called "Caution: steep top end at 19.0 kHz, with content beyond"**
  ([ADR 0118](../adr/0118-mastering-lowpass-from-17-khz.md)). No drop-outs under the step and content above it that
  follows the music (20 dB under it): a mastering lowpass, "Lossless". `VERDICT_VERSION` 7 re-judges stored verdicts
  on open.
- **Fixed: the analysis bar said "Analysing · 0 left" while GLUE Home worked through 300 songs.** It showed only
  the browser's count of songs waiting; it shows GLUE Home's own queue now.
- **Fixed: Duplicates' buttons overlapped "in no playlist".** The column fits its buttons.
- Another browser on the computer looks for GLUE Home more patiently (2 s per port) and again every 15 s until it
  finds it, instead of once a minute (a busy computer could leave it on its own storage meanwhile).

## 2026-09-30 · Duplicates: versions kept apart; "Keep · not a duplicate" and "Mark as duplicates"
- **Fixed: an instrumental and the vocal, a studio and a live take, a 4- and a 7-minute version grouped as
  duplicates** ([ADR 0117](../adr/0117-duplicates-are-one-version.md)). Copies are duplicates only if they're the
  same version: the same version words in the title (or "live" in the album), and lengths within 10 s (6 % on long
  songs).
- **"Keep · not a duplicate"** on a copy in Duplicates takes it out of its group for good; clean up the rest.
- **"Mark as duplicates"** (song menu, two or more songs chosen) makes your own group, cleaned up like any other.
- **Fixed: double-clicking a row over an artist or album opened another song.** A name opens its songs only on
  a single click, a moment later.
- The test fixture `flac-96k-24.flac` is "Genuine hi-res: content to 46.6 kHz" (flat noise to 48 kHz), not
  "Upsampled"; the e2e tests that relied on the old label were changed on purpose (ADR 0116).

## 2026-09-30 · Quality: a quiet top end is still hi-res, and upsamples that passed are caught (GLUE Home 0.37.1)
- **Fixed: "FIREFLIES" (Doechii, 24/88.2 FLAC) called "Upsampled from 48 kHz"**
  ([ADR 0116](../adr/0116-hi-res-by-what-reaches-past-24-khz.md)).
  - Its music fades out before 24 kHz, but its own air and noise carry on to 44 kHz, 78 dB over 24-bit digital
    silence. A hi-res file is now judged by how far its content reaches above digital silence: past 30 kHz,
    genuine.
  - All 11 of your songs called "Upsampled" (the same album) are "Genuine hi-res" now.
- **Upsamples made with ffmpeg's default resampler were called "Genuine hi-res".** Its faint residue passed for
  content. Content that stops at 22 or 24 kHz and falls off a cliff is "Upsampled" now (checked with soxr and
  ffmpeg fakes of the same song).
- Stored verdicts are judged again when a collection opens, with no decoding. That covers warnings, failures
  and "Genuine hi-res", with the stored analysis from the browser or GLUE Home.
- A song that fails to analyse is tried once more before it's saved as "Couldn't analyse" (under load, one
  failure isn't proof, and a failed song leaves the library's lists).

## 2026-09-30 · The library: its place kept, links on names, no unreadable songs in it
- A song whose file can't be analysed is only in "Couldn't analyse", not in All tracks, Recently added, tags or
  Browse (its count too). Playlists keep what you put in them.
- The library keeps its place: a song's page and back (or another view and back) finds the table where it was.
- A playlist's numbers always show (they shared a class with the drag handle, shown only on hover).
- The phone's "All tracks" counts songs as the desktop does (one per song, not every copy of a duplicate).
- The Overview column's mini spectrograms and waveforms have no black background: the theme's shows through.
- An artist, album, genre or label clicked in the table shows that value's songs (the whole album, say). The
  second click on the one selected song still edits it.
- "Needs attention" is now "Lower quality", with a tooltip: it's for information.
- Tests: e2e `narrow.spec` (its place kept on 3,000 songs; an album clicked), `library.spec` (an unreadable file,
  the playlist's numbers).

## 2026-09-30 · The vault: one file for how GLUE works now; the name MCO retired
- **A new session reads far less.** It used about 40% of a Claude Pro session's budget just to understand
  GLUE (about 700 KB of vault). Now:
  - [SYSTEM.md](../SYSTEM.md) (13 KB) says how GLUE works today, in one place;
  - [handoff.md](handoff.md) is one rolling note (state, waiting on the user, next);
  - older handoffs and changelog entries are in [archive/](archive/);
  - feature files open with a "Now" section (the template too);
  - `CLAUDE.md` says to read only SYSTEM.md, the handoff and the roadmap, and to look up features and ADRs
    by term instead of reading them in bulk.
- **MCO → GLUE** in the docs and the vault (the lowercase `mco` file and setting names stay; data depends on
  them). ADR 0035 keeps the old name: it's the record of the rename. `features/mco-folder-backups.md` is now
  `glue-folder-backups.md`. The old `joaopmanso/mco` forwarding repo is retired; the local remote now uses
  the repo's exact name (`glue`), so pushes no longer say "This repository moved".

## 2026-09-30 · Edge shows what Chrome shows; phones off the collections' lists (GLUE Home 0.37)
- **Fixed: another browser on the desktop (Edge) opened its own storage, with every folder asking for
  permission** ([ADR 0115](../adr/0115-any-browser-takes-glue-homes-link.md)). GLUE Home now gives any GLUE page on
  its computer its link directly: Edge, signed in, opens GLUE Home's library (the GLUE folder, its music folders,
  no permission), as Chrome does, and afterwards at once on every visit.
- **Fixed: phones listed under a collection as "A computer no longer in your account · 0 songs".** Only a computer
  with songs or music folders sends its numbers; GLUE Cloud ignores a phone's; the old lines no longer show, and
  any computer's line can be taken off with its ×.
- Tests: GLUE Cloud (a phone's numbers ignored, a line taken off), e2e `homemode.spec` (a browser that never met
  GLUE Home signs in and opens its library), `shared.spec` (the lists).

## 2026-09-30 · Every device's profiles in one list; GLUE Home picks up new folders at once (GLUE Home 0.36.1)
- **Profiles are every device's** ([ADR 0114](../adr/0114-profiles-are-every-devices.md), amends 0113): all the
  profiles of all your devices show everywhere ("404", "404" and "Joao Manso" now); each device keeps its own
  choice; delete the extras from "Who's using GLUE?" and they're gone on every device. The profiles the first
  version dropped come back once.
- **Fixed: songs of newly added folders waited until GLUE Home restarted.** It looked for new songs at most
  every 5 minutes, and not while analysing; now songs added from a tab are looked for at once, also mid-run.
- Tests: GLUE Cloud's merge, the profiles put back, e2e `shared.spec` (profiles on two devices) and
  `homemode.spec` (a song added after "all analysed" is analysed within seconds).

## 2026-09-30 · Profiles are the account's artist aliases
- **Profiles are the same on every device** ([ADR 0113](../adr/0113-profiles-are-the-accounts-aliases.md)):
  artist aliases the account keeps (pick, create, rename, delete, BPM range), seen at once on the account's
  other devices. A first sign-in with none asks for one.
- **Fixed: the iPhone made "Joao Manso"** from the account's name. A device without a library of its own now
  uses the account's profile ("404"), or asks.
- The list is seeded once, from the first computer with a GLUE folder of its own: **open the desktop first**,
  so "404" keeps its id. After that, a device's own profiles the account doesn't have drop out ("Joao
  Manso", the laptop's own "404" becomes the account's).
- Nothing moved on disk: each GLUE folder keeps one library (its profile folder), which every alias opens.
  Backup and Cloud sync are the library's, on the "This computer" card.
- GLUE Cloud migration 0010 (`profiles`). Tests: the migration, GLUE Cloud's profiles, e2e `phone.spec` and
  `shared.spec`.

## 2026-09-30 · The account's collections: one box each, with its computers (GLUE Home 0.36)
- **Fixed: two "My collection · 0 songs · changed just now" boxes** ([ADR 0112](../adr/0112-the-accounts-collections.md)).
  - One box per collection, listing its computers: each one's songs, whether it's online (or when it was
    last seen), whether GLUE Home runs there, and its last change. The counts come from each computer after
    its sync (GLUE Cloud migration 0009).
  - Rename and Delete on the box. A rename reaches every device. A deletion asks for the name to be typed;
    every device then backs the collection up (`backups/pre-deleted-…zip`) and forgets it; GLUE Cloud keeps
    its data 30 days, then purges it.
  - The second box is the 8-song `c8f50116…`, made quietly: delete it from its box.
- **Fixed: a second collection could become the account's with nobody asked.** While the account has
  collections, the box asks (put into one, keep as its own, not now). "New collection…" is the account's own.
- Putting a collection into the account's joins it only once that worked.
- Tests: GLUE Cloud (numbers per computer, rename, deletion with 410 and purge); e2e `shared.spec` (heavy):
  one box with both computers' numbers, a new collection, a rename, a deletion the laptop follows with a
  backup.

## 2026-09-30 · One meaning of "not analysed", GLUE Home's analyses on screen, folders take their songs (GLUE Home 0.35)
- **Fixed: "Not analysed yet 0" while Stats said 903** ([ADR 0109](../adr/0109-one-meaning-of-not-analysed.md)).
  - One function says where a song stands: done, couldn't analyse, waiting, on another computer, or no
    file. The sidebar, its views, Stats, the analysis bar and both queues (the tab's and GLUE Home's) count
    with it.
  - New "Couldn't analyse" entry in the sidebar (only when there are some). "Analyse now" tries them again.
  - Stats says why songs aren't graded: waiting, couldn't analyse, no file, on another computer.
  - Failures that aren't the file's fault (took too long, out of memory, the worker stopped) are never
    stored, and are tried up to three times a session. The ones already stored (297 on the desktop) are
    analysed again, with no migration.
- **Fixed: songs with a label but no Overview, and song pages that analysed again**
  ([ADR 0110](../adr/0110-screen-takes-glue-homes-analyses.md)).
  - In Home mode the Overview, the waveform and a song's details come from GLUE Home's cache when the
    browser has none, also for songs analysed while no tab was open.
  - A song page there never analyses in the tab: it asks GLUE Home to do it now, and says so.
  - Writing song info into a file restamps its cached analysis, so it isn't analysed again.
- **Fixed: removing a music folder left its songs as "No file linked"**
  ([ADR 0111](../adr/0111-removing-a-folder-removes-its-songs.md)).
  - Its songs on this computer now leave with it (a song another computer has stays). The question says
    what goes with them: "4 songs, 1 rated, 1 in 1 playlist".
  - Songs already left with no file get a bar once per collection: "Remove them" (after a backup,
    `backups/pre-orphans-….zip`) or "Keep them". On the desktop that's the 484 from F:\preparation and
    F:\temp.
  - The song page says why a song has no file (a DJ library, added on its own, its folder removed).
- Tests:
  - unit tests: `analysisState`, and what a removal takes with it;
  - e2e `library.spec`: the removal question's counts, the folder's songs gone, the orphans bar once;
  - e2e `homemode.spec` (heavy): a stored time-out analysed again by GLUE Home; with a tab opened later,
    the Overviews and a song page come from GLUE Home's cache.

## 2026-09-30 · One id per computer, and the desktop's songs put back under it (GLUE Home 0.34)
- **Fixed: the desktop's songs were written under a stand-in ("this-computer")** ([ADR 0108](../adr/0108-one-id-per-computer.md)).
  - What happened: a tab opened before sign-in finished, and Edge's own private library claimed the
    desktop's entry. After that, GLUE Home saw every one of the desktop's songs as another computer's: it
    stopped analysing them, and other devices couldn't stream them.
  - GLUE Home now learns its computer: from GLUE Cloud (`GET /v1/computer`), or from the music folders it
    found on this disk (then it vouches for it). Activity says which, or why it can't tell.
  - Only the GLUE folder recorded for a computer writes its copies, analyses, folders and entry. An unknown
    computer writes none of them, and nothing is ever written as "this-computer".
  - **The repair, once, with a backup first** (`backups/pre-repair-…zip`): the stand-in's copies,
    analyses, folders and libraries become the computer's; a song that was twice in TO BE SORTED is once,
    with its playlist places kept; the computer's entry names its own folder again. It's sent up to GLUE
    Cloud like any edit.
  - A browser that kept a library in its own storage opens GLUE Home's on a computer where it runs.
  - Requests from other devices that name the wrong profile folder still find the collection.
  - A merge of two browsers moves GLUE Home's companion with them.
- **GLUE Home 0.34.1:** in its settings, the page picked in the list stays marked when the pane can't
  scroll it to the top ("Updates" lost its mark to a hidden "Received").
- **Fixed: "Analysis done" every minute.** It now tells only what that run did, and only when it did
  something.
- Tests:
  - unit tests: who may write a computer's parts, and the repair (a store shaped like the desktop's data);
  - `/v1/computer`, and the companion following a merge;
  - e2e `identity.spec` (heavy): GLUE Home vouches, repairs, and GLUE Cloud gets it; a browser's own
    library gives way to GLUE Home's;
  - `homemode.spec`: a second run with nothing to do says nothing.

## 2026-09-29 · GLUE Home and the browser no longer run out of memory while analysing (GLUE Home 0.33)
- **Fixed: GLUE Home and Chrome crashed while analysing** (since 0.31,
  [ADR 0107](../adr/0107-sync-looks-only-at-what-changed.md)).
  - Every push to GLUE Cloud (every 25 analysed songs) read and parsed the whole collection, and rewrote a
    sync state as big as the collection. Measured on 13,000 songs: 21 MB read and 22.6 MB written per push.
    Now 1.3 MB and 0.66 MB, about the changed songs' files.
  - The sync is told which files changed (what the store wrote). Every file is looked at on the first
    sync and every 30 minutes.
  - The sync state keeps each file's agreed copy on its own; the old single file is split once.
  - Taking changes in reads only the files they touch.
- **Fixed: a song's 2-minute limit ended every analysis running** (since 0.3.1, much worse with 12 at a
  time). Songs running when it fired failed as "took too long", or hung. Now the limit is cancelled when the
  song finishes, and ends only its own worker.
- Comparing songs ignores the order of their fields (two stores never send a song back and forth).
- Tests: `tests/syncCost.test.ts` measures bytes read and written per push and per pull on a 13,000-song
  library.

## 2026-09-29 · GLUE Home online again for streaming (GLUE Home 0.32)
- **Fixed: GLUE Home could stay offline for the account's other devices.** Since 0.28 it reads its settings
  fresh at start-up. Settings that never said "running" (Start or Stop never pressed) counted as stopped.
  - It never joined the signaling room, so nothing streamed from it: no waveforms, details or playback on
    the laptop or phone.
  - Analysis, the local link and the desktop's tab all kept working.
  - Now only an explicit Stop stops it.
- **The track page says why a song can't stream here:** no GLUE Home on that computer is connected to the
  account, or it's offline (and when it was last seen).
- Tests: GLUE Home with no "running" in its settings goes online, and stays connected when other settings
  are saved (it fails on 0.31).

## 2026-09-29 · The account's collection as a snapshot and a log: real-time sync, few rows (GLUE Home 0.31)
- **GLUE Cloud keeps each shared collection as a snapshot and a log of changes**
  ([ADR 0106](../adr/0106-shared-collection-as-a-snapshot-and-a-log.md); supersedes the pacing of 0105).
  - A push is one row, however many songs.
  - Of a file of songs, only the songs that changed are sent, not the whole file.
  - Now and then the device that pushed folds the log into the snapshot.
- **No more waiting:** changes go up within seconds, while analysing too, and the account's other devices
  are told at once.
- A full analysis of a large library now costs a few thousand rows written, not ~80,000.
- **Moving over:** what's in GLUE Cloud becomes each collection's snapshot. A GLUE tab or GLUE Home from
  before is told to update when it tries to push (410).
- **Admin:** the cloud card also counts the changes in the log.
- **Tests:** the sync engine's unit tests and the shared, phone and GLUE Home end-to-end tests now run GLUE
  Cloud's real code on an in-memory SQLite (`tests/sharedCloud.ts`), in place of three hand-written
  stand-ins.
  - New unit tests: a push is one entry; a rating sends one song; a long log is folded and a new device
    reads snapshot then log; state from before the log; the old push refused.
  - The cloud API tests: the log, stale entries, checkpoints, limits.

## 2026-09-29 · Fewer cloud writes, faster analysis (GLUE Home 0.30)
- **Pushes to GLUE Cloud are paced** ([ADR 0105](../adr/0105-pace-cloud-pushes-and-analyse-more-at-once.md)).
  - Before, each batch of 25 analysed songs re-sent ~50 whole files: about 90,000 rows written in a day,
    against the free plan's 100,000.
  - Now, while GLUE Home analyses (or right after a scan or a big removal), only the user's own edits go
    up at once. The rest goes at most once an hour, and when the work ends.
  - A tab without GLUE Home pushes at most every 10 minutes while it analyses.
- **GLUE Home analyses more songs at once:** the computer's threads less 4, from 2 to 12 (it was at most
  4). "Songs at a time" in GLUE Home's Activity sets it (1–24).
- Tests: unit (the pacing; a push of some files, or none); e2e (the setting).

## 2026-09-29 · GLUE Home is the library's engine (GLUE Home 0.29)
- **On a computer with GLUE Home, GLUE Home writes the library and the website is its screen**
  ([ADR 0104](../adr/0104-glue-home-is-the-librarys-engine.md)).
  - Every change made in the tab goes to GLUE Home's engine and is saved there: playlists, ratings, tags,
    notes, song info, removing songs or folders.
  - GLUE Home analyses (the tab no longer does), and the tab shows its progress ("by GLUE Home") and its
    results, with waveforms and details.
  - Closing the browser stops nothing that was asked.
  - No account needed for any of this (the local link's new `/rpc`).
- Removing thousands of songs no longer waits on this browser's cache.
- Still in the tab for now: scanning folders, importing DJ libraries, writing song info into files (their
  results already go to GLUE Home). Next: those on GLUE Home, the "GLUE Home isn't running" bar with the
  browser fallback, and other devices' requests.
- Tests:
  - unit: the same changes, made directly or sent as ops, give the same files;
  - e2e: GLUE Home's real service page as the engine for a tab with no account (analysis, details, a
    rating and a playlist it writes, Stop and Resume, removing with the tab closed).

## 2026-09-29 · Music folders no longer lost after a refresh (GLUE Home 0.28)
- **Fixed: music folders added in Home mode came back as "missing" after a refresh.**
  - GLUE Home's background folder search saved the settings it had read *before* it searched. That put
    every folder back at its old place, over a folder just picked with "Add folder".
  - Now it saves only folders it found anew, never one the settings changed meanwhile.
  - Every settings write of GLUE Home's service reads the current settings first and changes only its own
    keys (`bridge.patchConfig`), and it listens for changes before its first write.
- The start of the bigger change the user asked for: GLUE Home as the library's engine, the website as
  its screen (the plan: `plan-shared-collection`, and the steps in the handoff note).
- Tests: unit, a search's folders never over one picked meanwhile.

## 2026-09-29 · "Analyse now" is always there
- **Right-click "Analyse now" and the selection bar's "Analyse now" are always offered** for songs with
  a file, and analyse them again even if they're analysed already (the user asked). Before, they showed
  only for songs not analysed yet, and the button only with background analysis off.
  - This computer's songs: here, or by its GLUE Home in Home mode.
  - Another computer's: by that computer's GLUE Home ([ADR 0103](../adr/0103-glue-home-analyses-its-computers-songs.md)).
- Tests: an analysed song analysed again from its menu.

## 2026-09-29 · GLUE Home analyses the library, Stop, Analyse now, GLUE Home's Activity (GLUE Home 0.27)
- **GLUE Home analyses its computer's songs, also with the browser closed**
  ([ADR 0103](../adr/0103-glue-home-analyses-its-computers-songs.md)).
  - With no GLUE tab open, it puts the analyses into the library itself, and they're synced.
  - With a GLUE tab open in Home mode (signed in), that tab leaves the analysis to it, takes the results
    in with their details, waveforms and fingerprints, and shows "by GLUE Home".
- **Right-click "Analyse now"** also for another computer's songs: that computer's GLUE Home does them
  first.
- **Stop** in the library's analysis bar stops at once and turns background analysis off. In Home mode
  the switch pauses and resumes GLUE Home too.
- **GLUE Home's window: Activity.** What it's analysing, how many are left, how many wait to go into the
  library, Pause / Resume, what happened lately. Each new event shows as a toast: songs being analysed,
  a song received, analyses put into the library, changes from other devices.
- Fixed:
  - stopping an analysis stored the song being analysed as failed;
  - GLUE Home's analyses carried no file date, so they could never count as the song's.
- Tests:
  - unit: an analysis as data;
  - e2e: GLUE Home with no tab analyses into the library and says so; a tab in Home mode leaves it to
    GLUE Home, takes the results in (its cache too), and pauses and resumes it; Stop; GLUE Home's
    Activity, toasts and Pause.

## 2026-09-29 · Caches follow a collection; turning cloud sync off (GLUE Home 0.26, GLUE Cloud migration 0007)
- **Waveforms, analyses, fingerprints and covers follow a collection** when it's put into the account's
  ([ADR 0102](../adr/0102-caches-follow-and-cloud-sync-off.md)): in the browser's cache, and in GLUE
  Home's own (once, soon after it starts).
- **Turning cloud sync off asks first:**
  - this computer keeps its collections and stops syncing them;
  - in a browser's storage only, a copy can be downloaded;
  - a checkbox also deletes the account's copy from GLUE Cloud in 30 days. A device still syncing it, or
    turning sync on again, cancels that.
  - GLUE Cloud removes what's due once a day.
- A profile with cloud sync off isn't synced, by the tab or by GLUE Home.
- Fixed:
  - a checkbox squeezed to nothing on the start page;
  - GLUE Home's settings marking the page above a short section after a jump to it.
- Tests: the e2e browsers are dark, as the laptop is (CI's runner is light).
- Tests:
  - unit: the cache move (renamed songs, packs left to be made again); the 30-day deletion, cancelled by
    a sync;
  - e2e: the laptop's analyses under the account's collection after "Put into"; the desktop turning
    sync off.

## 2026-09-29 · One sync: cloud sync on means your collections are your account's (GLUE Home 0.25)
- **No more Share or Move buttons** ([ADR 0101](../adr/0101-cloud-sync-is-the-accounts-collections.md)).
  With cloud sync on and signed in, a collection becomes the account's when it opens, and syncs with
  every device.
  - If the account already has collections and this computer's has songs of its own, a box asks once:
    put this computer's songs into the account's collection (the same songs become one), keep it as a
    collection of its own, or not now.
  - A new, empty profile just takes the account's collection.
- **A phone (or any browser with no library of its own)** keeps the account's collections in the
  browser's storage, and opens, edits and streams them. It stays a session, not a device, and isn't
  listed as a member of the collection.
- **The old sync is gone** from the site, GLUE Home and GLUE Cloud's routes:
  - each device's own cloud copy;
  - merged collections and the merged view;
  - the queue of edits for other computers.
  The old tables in GLUE Cloud are untouched for now (dropping them waits for the user's go-ahead).
- The admin panel counts the account's collections; "Clear cloud data" clears them.
- Fixed:
  - a collection could become the account's before GLUE Cloud's list of collections arrived, making a
    second one;
  - GLUE Cloud's answers are checked before anything changes here.
- Tests:
  - the shared e2e tests without buttons (automatic, the box);
  - the phone test on the new model (browser storage, streaming, a rating and a title going up);
  - the cloud unit tests on the shared routes.
  The old sync's tests went with it.

## 2026-09-29 · After the first real try: one row per song, own copies only, the account menu, faster tests
- **What went wrong on the user's first try** (from the laptop's GLUE folder):
  - two sync systems ran at once: the old per-device upload dropped the desktop's cloud copy when it
    moved into the shared collection;
  - caches are kept per collection id, so the move lost the waveforms and analysis details;
  - GLUE Home doesn't analyse for the library, so analysis stopped when the browser closed;
  - "Music" and "Music Collection" on the desktop are two real copies on disk.
  The fix is planned in `plan-shared-collection` (one sync only, GLUE Home as the computer's server).
- **One row per song** ([ADR 0100](../adr/0100-one-row-per-song-and-own-copies.md)):
  - All tracks, tags, browsing and Recently added show a recording once, its best copy, with the N×
    badge;
  - choosing another copy ("Use in playlists") makes it the row;
  - playlists, music folders, Duplicates and the "needs…" views still show every copy.
- **In a shared collection, removing a song removes only this computer's copy**: another computer's
  copy, its analysis and its playlists stay. Removing a row of All tracks removes every copy of that
  song on this computer.
- **Another computer's copy shows where it is** (computer, folder, path) in Duplicates and on the
  song's page.
- **Phone: the account menu stays on screen** (it opened to the left of a button on the left).
- **Tests:**
  - the e2e suite runs in two projects (heavy tests two at a time);
  - test browsers have no GPU process and one analysis worker;
  - per-test times are written to `test-results/durations.json`.
  One test keeps this laptop busy on its own, so the suite is bounded by its total work, not by
  parallelism.

Older entries: [archive/changelog-2026-09-23-to-28.md](archive/changelog-2026-09-23-to-28.md).
