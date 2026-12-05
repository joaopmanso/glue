---
status: in-progress
milestone: M7
updated: 2026-12-05
adrs: [0057, 0076, 0077, 0078, 0079, 0080, 0081, 0082, 0211, 0212, 0213, 0214]
---
# Phone app (remote + offline)

## Now (2026-12-05, [ADR 0212](../adr/0212-the-phone-layout-is-a-companion-app.md), [0214](../adr/0214-a-set-is-planned-once-and-glue-home-draws-what-planning-needs.md))
- **A companion app** to the collection on the user's computers, the same design in the GLUE app and in a phone's
  browser.
- **The GLUE app starts at a login** (`PhoneStart.svelte`): Google through Safari (ADR 0211) or email; then the
  account's library opens. Phone browsers keep the website's front page.
- **Tabs:**
  - **Home:** each computer's GLUE Home, on or off; what's coming up; recently added; sets; playlists; what needs a
    look;
  - **Library:** all tracks, Browse, tags, quality, folders;
  - **Playlists;**
  - **Sets:** every set, a new one from a playlist;
  - **Search:** playlists, artists and tags first, then songs; the last searches kept.
  The account and settings are in a sheet from the avatar.
- **A tap on a song opens the player** (ADR 0214): the song played, unless it's the one playing (never paused from a
  list). The player (`PhonePlayer.svelte`) has:
  - its tempo, key, quality and rating;
  - its waveform with its cue points (`PhoneWave.svelte`, the seek bar; hot cues lettered on a rail, tapped to jump),
    drawn by GLUE Home on the song's computer;
  - the controls; Add to playlist, Song page, Artist, More; the queue.
- **The phone's own song page** (`PhoneSong.svelte`, with the same waveform) and **set page** (`PhoneSet.svelte`):
  - style, length, decks;
  - the running order, dragged by each song's handle; each song's ⋯ with level ±1 dB, key lock, take out;
  - songs added from a search;
  - each hand-over's sheet with whose bass;
  - the overview, saving the mix.
  The set is the one every device has: opened as kept, at once; planned again from GLUE Home's waveforms, never from
  songs downloaded (ADR 0214).
- **A Filter sheet** on lists of songs.
- **Gluey in the bar.**
- **GLUE Home streams a set to the phone** (ADR 0213, 0.86).
- **Next:** a set's file made by GLUE Home for the phone; playing with the screen locked (ADR 0210 spike 4).

## What it does
GLUE on a phone, in its browser for now:
- manage the desktop collection on the go: playlists, tags, ratings, notes, synced through GLUE Cloud;
- preview songs, streamed from the computer's GLUE Home;
- download chosen playlists to play offline.
There's no analysis on the phone. Store apps come later: Tauri 2 mobile, with Capacitor as the
fallback. They're planned in [mobile apps](mobile-apps.md) (M11, ADR 0210).

## Behaviour (planned, [ADR 0057](../adr/0057-keep-the-stack-fix-the-architecture.md) phase 4)
- **The cloud view becomes playable:**
  - each track knows which computer has it;
  - songs stream from GLUE Home by byte range, over WebRTC (ADR 0037), through a service worker;
  - on mobile data, a TURN relay.
- **Offline:**
  - an offline app shell (superseding ADR 0017), installable to the Home Screen;
  - the last cloud view kept on the phone;
  - an outbox, so edits made offline reach GLUE Cloud later;
  - playlists kept on the phone in its private storage.
- **A compact phone UI** (built 2026-09-28, see below; still to come: "keep offline" in the song's
  sheet, and lock-screen metadata for the mini player).
- **iOS limits:** audio, WebRTC and Web Audio stop when the screen locks or the web app is in the
  background. Previews play in the foreground only; lock-screen playback waits for the store app.

## How it works
- Built on phases 1–3 of [performance](performance.md): the shared row pipeline, the GPU drawing,
  and byte-range streaming.
- A typed platform interface (ADR 0007) with `web`, `memory` and later `native` implementations.

## Acceptance
- [ ] On a phone, over Wi-Fi and mobile data: open the desktop collection, edit, play a preview, keep a playlist offline and play it in airplane mode.

## Tests
- `e2e/phone-ui.spec.ts`: the phone layout at 390 × 844 with touch (tabs, rows, the player, sheets,
  playlists, browse, search, a song's page in the frame, no sideways scroll).
- `e2e/phone.spec.ts`: a signed-in phone opening the account's library, streaming, rating, sending.
- `e2e/narrow.spec.ts`: the phone layout draws only the rows on screen at 600 and 420 px.
- Still to come: WebKit (iPhone) for the layout; offline runs.

## Streaming done (2026-09-28)
- Byte-range streaming through a service worker is built ([ADR 0076](../adr/0076-songs-stream-by-range.md)); checked
  in Edge. Safari on an iPhone is the open question below.

## Limits & open questions
- **[UNVERIFIED]:**
  - Safari passing media byte ranges through a service worker;
  - data channels staying alive while the screen is locked.
  A spike on a real iPhone comes first.

## The library on any device (2026-09-28, [ADR 0077](../adr/0077-library-on-any-device.md))
- **A browser without a library of its own, signed in:** the account's library opens by itself from
  GLUE Cloud (the last one opened there, else the biggest merged collection, else the biggest
  collection). Nothing is made on the device.
- **Its songs stream** from a computer that has them ([ADR 0076](../adr/0076-songs-stream-by-range.md)).
- **Edits** go to the owning computers.
- **Devices › Send songs…** sends songs from the phone to a GLUE Home.
- The phone layout: next section.

## The phone layout (2026-09-28, [ADR 0078](../adr/0078-phone-layout.md))
- **When:** below 760 px wide, the library is a phone app with its own frame. Above that, nothing
  changes.
- **Tabs at the bottom:**
  - **Library:** All tracks, Recently added, TO BE SORTED, Needs attention, tags, music folders, and
    adding music (a folder, or songs).
  - **Browse:** artists, albums, genres, labels, years (the same lists as the desktop's Browse).
  - **Playlists:** the tree, a level at a time; a new playlist, or one built by the playlist builder;
    each list's ⋯.
  - **Search.**
  - **More:** the calendar, stats, analyze a file, light or dark, closing a cloud library or switching
    profile, the account and devices.
  - Each tab remembers where it was. Tapping the open tab goes back to its first screen.
- **Songs:**
  - Two-line rows: the cover, the title, the artist, BPM, key and length.
  - Play, Shuffle and Sort above the list.
  - A tap plays the song, and the list plays on after it.
  - ⋯ or a long press opens its menu.
- **Menus:** every menu is a sheet from the bottom, with the same entries as the desktop's right-click
  menus. The tag and genre pickers are sheets too. The note editor sits across the top.
- **The player:**
  - a mini player above the tabs;
  - a tap opens the full player: the cover, seek, shuffle, repeat, and the queue (Next up, Next from…).
- **Pages in the same frame:** a song's page (Details and Prepare), the calendar, an event. A back button
  replaces the desktop header; the tabs and the player stay. Nothing is wider than the screen.
- **Code:**
  - `lib/phone.svelte.ts` (the tabs, stacks and sheet);
  - `ui/phone/`: `PhoneApp`, `PhoneSongs`, `PhonePlayer`, `ActionSheet`.

## Tablets, playlists by touch, iPhone playback (2026-09-28)
- **Tablets** get the same touch layout at any width: any device with touch and no mouse
  ([ADR 0079](../adr/0079-touch-layout-and-playlists-by-touch.md)). Sheets and the player keep a
  readable width, centred.
- **Playlists by touch:** folders, select several songs, drag to reorder, remove with Undo, rename,
  colour, move, duplicate, delete ([playlists](playlists.md)).
- **Toasts** go by themselves after a few seconds.
- **iPhone playback:** songs start after the network answers, and play on by themselves
  ([ADR 0080](../adr/0080-play-on-elements-a-tap-unlocked.md)). Failures say what the browser said.

## Away from home, and covers (2026-09-28, GLUE Home 0.15)
- **Streaming and sending songs work away from the home Wi-Fi** through GLUE Cloud's relay, once
  its key is set ([ADR 0081](../adr/0081-turn-relay.md)).
- **Covers show on the phone:** from the computer's GLUE Home, then kept on the phone
  ([ADR 0082](../adr/0082-covers-from-glue-home.md)).
- **Open:** a real iPhone on mobile data, through the relay **[UNVERIFIED]**.
- **2026-09-28:** the music no longer stops when a song's page opens: its analysis no longer shares the music's channel, scrolling over the spectrogram doesn't seek, and songs go on to the next there ([ADR 0084](../adr/0084-playback-first-on-the-link-to-glue-home.md)).
- **2026-09-28:** covers missing from the songs' tags are looked up by GLUE Home ([ADR 0086](../adr/0086-covers-looked-up-by-glue-home.md)).
