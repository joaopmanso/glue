---
status: accepted
date: 2026-12-04
---
# 0210. Build GLUE's apps on one Rust core: the website's UI on phones and tablets, native Swift for CarPlay, Apple Watch and Apple TV

Extends ADR 0057's "Later: store apps with Tauri 2 mobile, wrapping the same Svelte app". That stands for phones and
tablets. The places a web view can't go get native apps on the same core.

## Context
- **The user (2026-12-04):**
  - "a full fledged mobile application", on an iPhone and an iPad through TestFlight, built on their Mac mini;
  - "keep all of the features we currently have as mobile features as well, even improve some of them like streaming
    and collection management";
  - Android and iOS;
  - "on iOS, tv, watch and carplay support are essentials";
  - no iOS experience: "you tell me".
- **What GLUE has** (vault/SYSTEM.md):
  - a Svelte 5 website with a phone layout (ADR 0078, 0079) that streams songs from GLUE Home (ADR 0076, 0077);
  - most of the engine already in Rust: `glue-store` (the library), the shared sync (ADR 0155), `glue-audio` (decode,
    analysis), `glue-sets` (the set mixer), `glue-interop` (DJ libraries), `glue-rtc` (WebRTC, GLUE Home's side),
    `glue-engine` (the stores, jobs, rpc), all held to the TypeScript by goldens.
- **The phone web app's limits** (features/phone-app.md): audio stops when the screen locks or the app is in the
  background. There's no lock screen, no CarPlay, no watch, no TV.
- **The platforms** (research/mobile-apps.md):
  - tvOS and watchOS have no web view, and CarPlay draws only Apple's templates. Those three are native Swift whatever
    is chosen;
  - since Rust 1.95, tvOS and watchOS are tier 2, so the Rust core runs on all of them;
  - CarPlay needs an entitlement Apple grants by hand;
  - TestFlight carries iOS, iPadOS, tvOS and watchOS builds; internal testers need no review.

## Decision
- **One Rust core for every app:** a new crate `crates/glue-mobile`, bound to Swift and Kotlin with UniFFI.
  - It holds the library (`glue-store` and the shared sync, with an outbox), the account, the settings, and the songs
    kept offline.
  - It reaches GLUE Home through **a client of GLUE Home's connection**: `glue-rtc`'s other side, the website's
    protocol, over GLUE Cloud's signalling, direct on the same network, a TURN relay otherwise.
    - Songs by byte range.
    - A set mixed by GLUE Home and streamed. This is R4 of ADR 0204's plan, which moves here.
  - **The player:** decode (`glue-audio`), gapless and crossfades, sets mixed on the device (`glue-sets`) or streamed.
    It feeds the platform's audio output: Swift's `AVAudioEngine` on Apple devices, Kotlin's `AudioTrack` (Media3) on
    Android.
  - So the phone, the car, the watch and the TV play exactly what GLUE Home and the website play.
- **iPhone, iPad, Android phones and tablets: the website's UI in Tauri 2,** as ADR 0057 planned.
  - The same Svelte app, with a third platform implementation, `native` (ADR 0007's interface beside `web` and Home
    mode), talking to the core in the same process. It's like Home mode's local link, without a port.
  - Audio is the core's player, not the web view's: it plays in the background, on the lock screen and in CarPlay.
  - Phone and tablet layouts already exist (ADR 0078, 0079). The iPad gets the desktop layout at its width.
  - **What it adds:**
    - Files and the share sheet to bring songs in;
    - downloads in the background;
    - streaming on mobile data that adapts its quality: Opus from GLUE Home, as R4 planned;
    - notifications from GLUE Home's jobs.
- **Native Swift where a web view can't go,** in the same Xcode project, sharing the core's XCFramework:
  - **CarPlay** (a scene of the iPhone app, the Audio entitlement):
    - lists of playlists, sets, recently added and the library;
    - Now Playing;
    - Siri ("play my Friday set") through App Intents.
  - **Apple Watch** (a SwiftUI watch app):
    - control what plays on the phone or on GLUE Home, and Now Playing;
    - playlists copied to the watch (from the phone with WatchConnectivity, or downloaded itself) and played with
      AirPods, phone left at home;
    - a complication.
  - **Apple TV** (a SwiftUI app):
    - the library, playlists and sets on the big screen, streamed from GLUE Home on the same network;
    - Now Playing with the live visualiser, ported to Metal;
    - Top Shelf.
  - **iPhone extras:** a Now Playing widget and a Live Activity (now playing, a sync or a download under way), Shortcuts.
- **Android extras, cheaply:** Android Auto through Media3's `MediaLibraryService`, fed by the same core. Android TV and
  Wear OS come later, if wanted.
- **Building and shipping:**
  - code here, builds on the Mac mini (Xcode, a device on a cable) while developing;
  - then CI: a macOS runner in GitHub Actions builds, signs with an App Store Connect API key (GitHub secrets, like
    GLUE Home's updater key), and uploads to TestFlight on every push that touches the apps;
  - Android goes to an internal testing track on Play, or an APK to begin with.

## Alternatives considered
- **Native apps everywhere** (SwiftUI on Apple, Jetpack Compose on Android): the best feel, but every screen written
  twice more (the library, playlists, the set builder, Prepare, events, help). Months of work before reaching what the
  website does today, and three UIs to keep in step.
- **React Native or Flutter:** turned down in ADR 0057. TV, the watch and CarPlay would still be native Swift.
- **The phone web app only** (a PWA): no background audio, lock screen, CarPlay, watch or TV.
- **Capacitor instead of Tauri:** a web view too, but no Rust in the process. The core would need its own bridge.
  It's still ADR 0057's fallback.

## Consequences
- **One engine to keep true:** the crates' goldens already hold the Rust to the TypeScript. The mobile core adds a
  client for GLUE Home's connection, tested against the real engine the way `e2e/fakeHome.ts` tests the website.
- **The Swift parts** (CarPlay, watch, TV, the player) are new code in a new language for the repo. They stay small:
  lists and Now Playing over the core, no logic of their own.
- **Apple's gates:**
  - the Developer Program membership;
  - the CarPlay entitlement (asked for first, as approval takes weeks);
  - the watch's chip (`arm64_32` on watches before Series 9, **[UNVERIFIED]** tier).
- **The vault:** a milestone (M11), research/mobile-apps.md, features/mobile-apps.md. Accepted by the user on 2026-12-04;
  the step-0 spikes confirm or change the [UNVERIFIED] points. The work is on the `mobile` branch until it has a first
  build on a device.
