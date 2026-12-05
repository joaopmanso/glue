---
status: accepted
date: 2026-12-05
---
# 0213. GLUE Home streams a set to another device as Opus, rendered only as far as the device lets it

The remote half of ADR 0204 ("Remote (next)"): listening. A file made remotely is still mixed by the device (below).

## Context
- **The user, 2026-11-27,** chose (ADR 0204): GLUE Home mixes whenever it runs; remotely, a stream of about 192 kbps
  Opus; an export made remotely downloads to the device in use.
- **The user, 2026-12-05,** chose to have it now, with the phone's sets (ADR 0212). A phone can't mix a set itself:
  every song would cross the link whole, and a phone's web view has little memory.
- **GLUE Home already mixes sets** (`crates/glue-sets`, the website's mixer ported) and streams them over the local link
  as f32 PCM at 44.1 kHz (`sets.rs`, ADR 0204).
- **Devices already talk to GLUE Home** over WebRTC data channels (`crates/glue-rtc`, ADR 0150):
  - requests numbered `n`;
  - answers sent as `meta`, then framed bytes, then `eof`;
  - the page gives up on a request after 20 s without bytes.
- **No licence in the repo:** libopus (BSD) is fine, but a C toolchain on every computer that builds GLUE Home isn't
  (Windows has no cmake here).
- **Spikes, 2026-12-05:**
  1. `unsafe-libopus` 0.2 (libopus translated to Rust by c2rust, BSD) builds on Windows and for Apple Silicon with no C
     compiler. It encodes 30 s of stereo at 192 kbps in 0.7 s (43× real time) and decodes it back.
  2. On the Mac mini's WebKit (macOS 27, the iPhone's generation): WebCodecs `AudioDecoder` decodes Opus and FLAC, and
     `<audio>` plays Ogg and WebM Opus. On iOS itself **[UNVERIFIED]** until the user's iPhone plays one.

## Decision
- **The protocol** (`src/core/transfer.ts`), on a device's session (its `stream` channel):
  - `set-open {profile, collection, plan}` → `{id, length, missing}`;
  - `set-plan {set, plan}` → `{length}`;
  - `set-close {set}`;
  - `set-play {set, from, upto}`: a stream answer, `meta` with size -1 and `data {codec: 'opus', rate: 48000,
    channels: 2, frame: 960, skip, from}`. Each binary message holds about 200 ms of packets (each a u16 length and
    its bytes). `eof` comes at the end.
  - `set-credit {set, upto}`: GLUE Home may render up to `upto` (mix frames). The page keeps about 20 s ahead of its
    playhead and asks again every 5 s.
  - `set-stop {set}`: paused. A newer `set-play` of the session stops the older one too.
- **GLUE Home** (`crates/glue-engine`):
  - `sets.rs` `set_opus` reads the session's mix stream (ADR 0204) only up to its credit, a `Gate` per session;
  - `opus.rs` resamples it to 48 kHz (a 32-tap windowed sinc with an exact position, so blocks of any size give the
    same samples) and encodes it with libopus (`unsafe-libopus`: 192 kbps, music, 20 ms);
  - `answers.rs` answers `set-*`; `Answer::Stream {data, rx}` is new;
  - `crates/glue-rtc` `Server::send_stream` sends what `rx` yields as the usual frames, then `eof`. When the device goes,
    `rx` is dropped and the renderer stops.
  - GLUE Home 0.86.
- **The page** (`src/lib/sets/remote.ts` `RemoteSet`):
  - every song of the set on one other computer, its GLUE Home online: the plan is sent with that computer's track ids;
  - the packets are decoded by WebCodecs, the encoder's look-ahead dropped;
  - they're played by the preview's worklet in an AudioContext of its own at 48 kHz, the playhead converted back to mix
    frames (`preview.svelte.ts`);
  - who mixes is worked out as soon as the plan is given, and the set's page says "Mixed by GLUE Home on <computer>";
  - the 48 kHz context is made in the tap on Play, which iOS needs to start audio;
  - otherwise (songs on several computers, its GLUE Home offline, no WebCodecs) the browser mixes, as before, and says
    why.
- **`remoteFiles.ask`:** an answer of size -1 is a stream, with no idle limit. `set-play` goes on the channel for
  what's playing.
- **The tests:**
  - `opus.rs` unit tests (the resampler's seams and its tone; packets decoding back);
  - `e2e/phone-remote-set.spec.ts`: a phone plays a minute-long set mixed by the test's GLUE Home (its real engine),
    past the first credit.
  - The test engine hands a stream over in pulls (`command` `answer` → `{stream}`, then `stream-next {pull}`), which
    `e2e/home-rtc.ts` sends as `send_stream` does.

## Alternatives considered
- **The `opus` crate (libopus through `audiopus_sys`):** needs cmake and a C compiler on every computer that builds
  GLUE Home.
- **A pure-Rust Opus encoder** (`opus1`, `opus-pure`): young; libopus's own encoder is the reference.
- **FLAC or PCM for listening:** 700 kbps to 1.4 Mbps; too much for mobile data.
- **Pulling a window at a time** (no credit): a new encoder for each window clicks at the seams.
- **Rendering as fast as the link takes it:** a 2-hour set would be mixed and sent in full while one hand-over is
  previewed, and every seek would throw it away.
- **Ogg Opus through the service worker into `<audio>`:** would also play with the screen locked (spike 4 of ADR
  0210). But it needs an Ogg muxer and a different playhead, and seeking restarts the element. It's kept for the
  native player of ADR 0210.

## Consequences
- GLUE Home renders a remote set only about 20 s ahead of what's heard, so seeking or editing costs at most that.
- While a stream runs, GLUE Home counts as serving (`rtc.rs` `busy()`): its background thumbnails and updates wait.
  A paused set stops its stream.
- **An export made remotely still mixes on the device** (the songs cross the link). Next: GLUE Home sends the mix as
  FLAC (a streaming encoder: `flacenc`'s frames written as they're made), which the device writes as WAV or MP3 and
  saves (on iOS, through the share sheet).
- Two codecs to keep in step: `unsafe-libopus`'s encoder in GLUE Home, the browser's decoder.
