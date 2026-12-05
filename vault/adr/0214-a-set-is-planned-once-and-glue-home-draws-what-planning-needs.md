---
status: accepted
date: 2026-12-05
---
# 0214. A set is planned once and kept on every device; GLUE Home draws the waveforms planning needs

Amends ADR 0199 (the set kept on its playlist) and ADR 0213 (sets away from the songs). Neither is rewritten.

## Context
- **The user, 2026-12-05,** after trying sets and the player on the iPhone:
  - "the sets stay a long time with the 'placing beat grids' … this should be done in the pc";
  - "sets / tracks etc should be editable anywhere, but the editing should be done on the glue home app so that it can be done remotely. I want the sets to propagate and have a single version, not have to create them on each device";
  - "should be able to make basic edits to the set if needed, not just listen to it";
  - "touching a track should open the player page and provide all the options there, not pause/play. there should be a visual of the waveform and cuepoints."
- **What `sets.open` did:**
  - It placed beat grids before looking at the plan kept on the playlist. That needs every song's waveform, made in the browser from the song's file.
  - On a phone, the songs are on the desktop, so it downloaded each whole song from GLUE Home: that was the long "Placing beat grids". Afterwards, `'background'` downloaded every other song for the lanes.
- **Whether the kept plan was used** depended on the device: the playlist's songs that this device could plan (`songOf`: a tempo, a length). A device that saw one song differently planned the set again and saved that over the shared one.
- **Sets already propagate:** a set is kept on its playlist (`List.set`), and the shared sync carries it to every device within seconds (1.5 s after a save; the others are told through the signaling room).
- **Waveforms are per device:** each browser keeps its own (`waves/…` in its cache). GLUE Home had only the rows' mini waveforms (`w/…`).
- **Planning is quick arithmetic once each song's grid and waveform are known** (`planSet`, `gridFor`). The work is in reading the songs.

## Decision
- **One set, kept:**
  - A plan records the playlist's songs it was planned from (`SetPlan.of`).
  - `planFits(plan, items)` (`src/core/sets/fits.ts`): it fits while the playlist is the same. A plan saved before `of` existed fits while its songs are in the playlist in its order.
  - The answer is the same on every device: nothing about the device takes part.
  - A set that fits opens at once, as kept. The plan's items carry each song's grid (`bpm`, `beat0`), so no waveform is needed to show it, mix it or play it.
  - It's planned again only when the playlist changed (keeping the set's style, decks, tempo, key lock and length), or when the user asks (a style, a length, songs moved, added or taken out).
- **Edits are saved on the playlist from any device,** and the sync carries them (ADR 0094, 0106). The set's computer and its GLUE Home get them like any other change, and what's playing follows at once (`set-plan`, ADR 0213).
- **GLUE Home draws the waveforms** (GLUE Home 0.87):
  - `crates/glue-audio` `waveform` is `computeWaveform` and `monoOf` ported line for line; `tests/golden/*/waveform.json` holds it to the TypeScript byte for byte.
  - The engine answers `wave {profile, collection, track}` with the browser's own waveform file (`src/store/waveform.ts`). It's kept in GLUE Home's cache (`v/…`) while the song's size and date match, else made from the song, one at a time.
  - The song is read as a player reads it (its waveform is for someone looking at it now).
  - One not made within 10 s answers PENDING. It's made meanwhile, and the page asks again (every 3 s, up to 12 times), so a slow one never holds the device's connection.
- **The page** (`src/lib/waves.ts` `waveFor`) gets a song's waveform from this device's cache, else from GLUE Home on the song's computer (`remoteFiles.wave`), else makes it from the file when this device has it. It's then kept in this device's cache. Prepare, sets and the phone's player use it.
- **A device never downloads a song to plan a set.**
  - Planning again waits for the waveforms: "Getting the waveforms from GLUE Home on Desktop: 3 of 12".
  - When one can't be had (that GLUE Home is off), the set stays as kept and says why.
- **On the phone:**
  - **A tap on a song** plays it and opens the player. On the song already playing, it opens the player and never pauses it.
  - **The player has** the song's tempo, key, quality and rating, and its waveform with its cue points (`PhoneWave`: hot cues lettered on a rail, tapped to jump; memory cues marked). The waveform is the seek bar. Then the controls; Add to playlist, Song page, Artist and More; and the queue.
  - **A song's page** has the same waveform.
  - The player asks GLUE Home for a waveform only once its song has started: the song comes first.
  - **The set page adds** dragging a song by its handle, a song taken out (out of the playlist too), songs added from a search, and each song's level (±1 dB) and key lock, as the desktop's round menu has them.

## Alternatives considered
- **Planning in GLUE Home** (`planSet` ported to Rust, the device sending edits as requests):
  - The engine writes the GLUE folder only while no tab holds its lease (ADR 0051), so the desktop's open tab and GLUE Home would both write sets.
  - Every edit would wait on the connection.
  - Planning is cheap; what's expensive (reading the songs) is what moves to GLUE Home.
- **Waveforms from the kept analysis** (`wave_from_details`, as the mini waveforms): the analysis keeps a 512-row spectrogram, not the onset envelope the beat grid is placed on. A grid placed on it would differ from the browser's.
- **Shipping the browser's waveforms through the sync:** about 250 KB a song in GLUE Cloud for every song ever opened in Prepare or a set, against the rule that derived data stays local (caches).
- **Trusting any kept plan** (no `of`): songs added to the playlist later would never join its set.

## Consequences
- **Opening a set costs nothing anywhere.** Planning again on a phone costs about 250 KB a song, once (kept).
- **A set planned on any device from GLUE Home's waveforms matches what the desktop would plan,** byte for byte for lossless files. Lossy files are decoded by the browser on one side and Symphonia on the other, so their grids can differ by a few milliseconds. That only matters when a set is planned again.
- **Two edits at once on two devices:** the sync merges the playlist field by field, and its set is one field (the later save wins; a clash waits in the box as for any field).
- **The test engine is an unoptimised build:** a waveform takes it seconds. Tests pause a song before waiting for one, or a short fixture ends meanwhile.
