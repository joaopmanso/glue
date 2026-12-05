---
status: in-progress
milestone: M11
updated: 2026-12-04
adrs: [0057, 0210]
---
# Mobile apps: iPhone, iPad, Apple TV, Apple Watch, CarPlay, Android

## Now (2026-12-05, step 1 begun)
- **The app as a companion** ([ADR 0212](../adr/0212-the-phone-layout-is-a-companion-app.md)): it starts at a login, then
  Home, Library, Playlists, Sets and Search ([phone-app.md](phone-app.md)). Its icon is the website's glue stick, full
  bleed (`mobile/app/icon.svg`, `mobile/scripts/icon.mjs`).
- **GLUE for iPhone** (`mobile/app`, Tauri 2, bundle `io.github.joaopmanso.glue`): one window showing the live website
  with `?app=ios` (`inApp()`), links leaving GLUE in Safari, background audio declared. Built, signed and installed from
  Windows (`mac.sh app`). On the user's iPhone 17 (2026-12-05): it opens, analyses and plays; stem separation closed it
  (the model outgrows the web view's memory), so the app doesn't offer it yet.
- **Signing in** through Safari ([ADR 0211](../adr/0211-the-phone-app-signs-in-through-safari.md)): Google's sign-in
  refuses app web views.
- **Spike 2 passed** (CI, then the user's Mac mini): the core runs on iPhone, Apple TV and Apple Watch simulators, and builds for Android with its Kotlin bindings.
- **On the user's iPhone 17** (iOS 27.0.1): GLUE Probe (`mobile/apple/Probe`, a small SwiftUI app made by XcodeGen) built, signed with the free Personal Team, installed over Wi-Fi and opened, all from Windows (`mac.sh probe`). The core decoded a 3-minute WAV picked from Files in 0.13 s (about 1,400× real time).
- **Signing over SSH** fails: each SSH session gets its own, locked keychain. `mobile/scripts/gui.sh` runs the signing build as a one-off launchd job in the Mac's logged-in session, whose keychain is open; the user stays logged in on the Mac.
- **The core:** `crates/glue-mobile` (UniFFI 0.33): the version, a song decoded as GLUE Home decodes it, a set's length through the set mixer. Swift package `mobile/apple/GlueCore`; `mobile/scripts/build-core.sh` builds the XCFramework (macOS, iPhone, iPad, Apple TV, Apple Watch, devices and simulators), `test-core.sh` runs its Swift tests on each. CI (`.github/workflows/mobile.yml`, the `mobile` branch) does both, and builds the core for Android with its Kotlin bindings.
- **Development stays on Windows** (the user, 2026-12-04): the Mac mini only builds and installs, driven over SSH by `mobile/scripts/mac.sh` (it sends the working tree's `crates/` and `mobile/`, then builds, tests or installs there). Devices are paired with the Mac and reached over Wi-Fi.
- **The user's setup:** `mobile/README.md` (the Developer Program, the CarPlay request, the Mac mini, the devices, TestFlight's key).

The plan is [ADR 0210](../adr/0210-apps-one-rust-core-web-ui-on-phones-native-swift-elsewhere.md)
(accepted 2026-12-04, work on the `mobile` branch), with the facts in [research/mobile-apps.md](../research/mobile-apps.md). The phone web app
([phone-app.md](phone-app.md)) is where it starts.

## What it does (when done)
- **iPhone and iPad** (and Android phones and tablets): all of GLUE.
  - The library, playlists, sets, events, Prepare, analysis of a file, help.
  - Playing in the background and on the lock screen.
  - Songs streamed from GLUE Home anywhere, or kept on the device.
  - Collection management that works offline and syncs when back.
- **CarPlay** (and Android Auto): playlists, sets, recently added, the library, Now Playing, Siri.
- **Apple Watch:** control and Now Playing; playlists on the watch, played with AirPods.
- **Apple TV:** the library and sets on the big screen, the live visualiser.

## Plan (each step shipped through TestFlight and checked on the user's devices)
0. **Foundations** (the user, with step-by-step help):
   - A free Apple ID in Xcode to begin with (7-day installs, no TestFlight; the user's choice, 2026-12-04). The Apple
     Developer Program (US$99/year) a few weeks before CarPlay, then the CarPlay Audio entitlement request: Apple's
     answer takes weeks.
   - The App ID and bundle IDs (`…glue`, `.watchkitapp`, `.tv`), an App Group, App Store Connect's app record, an API
     key for CI.
   - The Mac mini: Xcode, Rust's Apple targets, the iPhone and iPad registered.
   - **Spikes**, each a yes or no before building on it:
     1. the Svelte app in Tauri 2 on the iPad and the iPhone: speed with a big library, touch, the keyboard;
     2. the core through UniFFI on the iOS, watchOS and tvOS simulators and devices (and `arm64_32`, if the watch is
        older than Series 9);
     3. extra targets (CarPlay scene, watch, TV, widget) kept across `tauri ios init`: in `project.yml`, or a script;
     4. playing in the background from the core through `AVAudioEngine` while the web view sleeps, with the lock
        screen's controls;
     5. a build uploaded to TestFlight by CI from a push.
1. **The phone and tablet app** (iOS first, then Android):
   - `glue-mobile` with the library and the sync, and the `native` platform implementation;
   - sign-in, the account's collections, the outbox;
   - the core's player: background, lock screen, gapless;
   - streaming from GLUE Home through the core's client (byte ranges, then Opus sets: R4);
   - songs kept offline, and songs brought in from Files.
2. **CarPlay,** then Android Auto, with Siri and App Intents.
3. **Apple Watch:** remote and Now Playing first, then playlists on the watch.
4. **Apple TV:** browse and play, sets, then the visualiser in Metal and Top Shelf.
5. **Extras:** widgets, Live Activities, Shortcuts, the share sheet, iPad (split view, keyboard shortcuts);
   Android TV and Wear OS if wanted.

## Open questions
- Which Apple Watch (the chip: `arm64_32` before Series 9).
- Enrolling as a person or a company: the name shown as the developer.
- Which Android devices to test on.
- The order of steps 2–4 (CarPlay, the watch, the TV): the plan puts CarPlay first, as its entitlement is already in
  hand by then.
