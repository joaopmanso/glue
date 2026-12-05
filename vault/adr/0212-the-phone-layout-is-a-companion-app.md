---
status: accepted
date: 2026-12-05
---
# 0212. The phone layout is a companion app: a login to start, Home, Library, Playlists, Sets, Search

Supersedes ADR 0078's tabs (Library, Browse, Playlists, Search, More). The rest of ADR 0078 and 0079 stands: the touch
layout on a narrow screen or a touch device, a stack of screens per tab, sheets for menus and questions.

## Context
- **The user, 2026-12-05,** signed in on the iPhone app (ADR 0211): "I can log in and browse and play songs. But it
  feels like the mobile version of the website not a full fledged app … redesign so we can feature the desktop
  features like playlists and song management, set creation, etc. … the goal for the mobile of course is to login to
  an account and behave as a companion app to an existing collection. no need for the splash page just a login page.
  the icon could be improved to match the website one."
- **Their choices:**
  - one phone design, for the app and for phone browsers;
  - tabs: Home, Library, Playlists, Sets, Search, with the account behind an avatar;
  - sets on the phone, with GLUE Home streaming the mixed set to the phone (ADR 0213).
- **What the phone had:**
  - plain menus;
  - the desktop's song page and set page squeezed into the frame;
  - nothing on the phone reached sets;
  - the calendar only under More.
- **The app opened on the website's front page:** slides, a stepper, how GLUE will be used, choosing folders. None of
  it applies to a phone that only opens a collection made on a computer.
- **Its icon** was GLUE Home's macOS icon (rounded, with a margin), drawn small inside iOS's own rounded square.

## Decision
- **The app's start** (`PhoneStart.svelte`, when `inApp()` and the library isn't open):
  - signed out: the GLUE stick and a login (Google through Safari, ADR 0211, or email);
  - signed in: "Opening your library…" while `lib/anywhere` opens the account's collection;
  - "Who's using GLUE?" as a list when the account has several profiles;
  - "No library on this account yet" when GLUE Cloud lists none (`shared.listed`).
  Phone browsers keep the website's front page.
- **The tabs** (`phone.svelte.ts` `PhoneTab`): Home, Library (with Browse in it), Playlists, Sets, Search.
  - **The account sheet** (`AccountSheet.svelte`, from the avatar on each tab's first screen) holds what More had: the
    account, the profile, devices, Calendar, Stats, Help, Analyze a file, light or dark, sign out.
  - Large titles fold into the bar on scroll.
  - Lists are grouped cards; playlists and sets show their covers (`Mosaic.svelte`).
  - The parts every screen uses (`.sh`, `.group`, `.cell`) are styled once, in `PhoneApp.svelte`.
- **Home** (`PhoneHome.svelte`):
  - each computer's GLUE Home, on or off, and how many songs can play now;
  - what's coming up in the calendar (flagged when it has no music yet);
  - recently added;
  - the sets;
  - the newest playlists;
  - what needs a look.
- **A song's page on the phone** (`PhoneSong.svelte`, in place of `TrackDetail` in the frame):
  - the cover, Play, Play next, Add to playlist;
  - tiles for BPM, key, length and quality;
  - the rating, genre, tags, the playlists it's in, notes;
  - Edit info, where its file is, Build a playlist from it, the DJ apps' values;
  - swipe for the next song.
  The full analysis and Prepare stay on the computer.
- **Sets on the phone:**
  - **The Sets tab** (`PhoneSets.svelte`) lists every playlist with a set and makes one from a playlist. A playlist's ⋯
    has "Mix it as a set…" too.
  - **The set page** (`PhoneSet.svelte`, in place of `SetView` in the frame) works on the same `sets` store:
    - style, length and decks;
    - the running order with times, a song moved up, down, first or last;
    - each hand-over's sheet: style, whose bass, ±4 bars, the next song earlier or later, "Hear it";
    - an overview to seek in, undo and redo;
    - saving the mix.
  - The names and the length are shared with the desktop's set page (`lib/sets/names.ts`).
- **A Filter sheet** on every list of songs (`PhoneFilters.svelte`): the desktop's filters as chips with counts.
- **Gluey on the phone** sits in the bar, in the logo's place, on each tab's first screen, so he never covers a screen's
  content. The phone's first tour points at Home's GLUE Home card, the tabs and him.
- **The app's icon:** the website's glue stick, full bleed on GLUE's dark ground, with no corners of its own
  (`mobile/app/icon.svg`). `mobile/scripts/icon.mjs` renders it with Edge and makes every size with Tauri's CLI;
  `app.sh` copies the iOS set into the Xcode project.

## Alternatives considered
- **A separate design for the app only:** two phone layouts to keep; phone browsers would stay "the mobile website".
- **Keep the five tabs, restyled:** sets and the calendar would still have no place, and More is a drawer of leftovers.
- **The desktop's set page made responsive:** its timeline is built for a mouse (wheel zoom, drags by the bar, hover);
  the phone gets the same plan through touch controls instead.
- **Prepare on the phone:** cue and grid editing on a 6-inch screen, against a waveform the phone would have to stream
  whole; left for the computer.

## Consequences
- The phone tests follow the new tabs (`e2e/phone-ui.spec.ts`, `phone.spec.ts`, `narrow.spec.ts`, `guide.spec.ts`),
  and the phone's sets have their own test (`e2e/phone-sets.spec.ts`).
- Playing a set on a phone needs the songs' computer's GLUE Home to mix it and stream it (ADR 0213); without it, the
  phone mixes it as a browser does.
- A song is reordered in a set with its ⋯ (up, down, first, last), not by dragging.
