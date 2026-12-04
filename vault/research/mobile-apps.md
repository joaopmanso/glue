---
updated: 2026-12-04
---
# Store apps for iPhone, iPad, Apple TV, Apple Watch, CarPlay and Android: facts for the plan

Checked on the web on 2026-12-04 for [ADR 0210](../adr/0210-apps-one-rust-core-web-ui-on-phones-native-swift-elsewhere.md)
and the [mobile apps](../features/mobile-apps.md) milestone. Claims not confirmed are marked **[UNVERIFIED]**.

## Rust on Apple's devices
- **Tier 2 since Rust 1.95.0** (2026-04-16): `aarch64-apple-tvos`, `aarch64-apple-tvos-sim`,
  `aarch64-apple-watchos`, `aarch64-apple-watchos-sim` (and visionOS). Before that they were tier 3 (nightly,
  `build-std`).
  - Sources: https://github.com/rust-lang/rust/pull/152021,
    https://doc.rust-lang.org/rustc/platform-support/apple-tvos.html,
    https://doc.rust-lang.org/nightly/rustc/platform-support/apple-watchos.html
- **Older Apple Watches** (before Series 9 and Ultra 2) run `arm64_32`, a separate target, `arm64_32-apple-watchos`.
  - **[UNVERIFIED]** that it's still tier 3. Which watch the user has decides whether it matters.
- **iOS** (`aarch64-apple-ios`, `aarch64-apple-ios-sim`): tier 2 for years. GLUE's crates already build for macOS.

## Sharing Rust with Swift and Kotlin
- **UniFFI** (Mozilla) generates Swift and Kotlin bindings from Rust: 0.31 (2026-01), 0.32.0 (2026-06-30).
  - Swift and Kotlin are fully supported.
  - The Rust is packaged for Xcode as an XCFramework, by hand with `xcodebuild -create-xcframework` or with
    `cargo-swift`.
  - Sources: https://github.com/mozilla/uniffi-rs, https://docs.rs/crate/uniffi/latest
  - **Confirmed 2026-12-04** (spike 2, CI run on b26df23): the core (`glue-audio`, `glue-sets`) built for iOS, tvOS and
    watchOS (devices and simulators) with Rust stable, and its Swift tests passed on iPhone, Apple TV and Apple Watch
    simulators. The same core built for Android (arm64, x86_64) with its Kotlin bindings. A release build must not be
    stripped: UniFFI reads its bindings from the library's symbols.

## Web views
- **tvOS has no web view.** WKWebView was never offered on Apple TV. UIWebView is private there, and apps using it are
  rejected.
  - Sources: https://medium.com/bpxl-craft/apple-tv-a-world-without-webkit-5c428a64a6dd,
    https://www.developer-tech.com/news/apple-tv-doesnt-support-webviews-pushes-clean-native-experience/
  - **[UNVERIFIED]** for tvOS 26 specifically, but nothing suggests it changed. Either way, an Apple TV app is a native
    app.
- **watchOS has no web view** either. https://developer.apple.com/forums/thread/698287
- **CarPlay draws only Apple's templates** (`CPListTemplate`, `CPNowPlayingTemplate`, …): no web view, no custom drawing.
  https://developer.apple.com/documentation/carplay.md

## Tauri 2 on iOS and Android
- `tauri ios init` generates an Xcode project (`gen/apple`, from an XcodeGen `project.yml`).
  - Running it again regenerates the project, so targets added by hand in Xcode can be lost. Projects keep a script to
    reapply them.
  - The closest worked example of an extra target is `tauri-plugin-widgets`: a Widget Extension added to the generated
    project.
  - Sources: https://docs.rs/crate/tauri-plugin-widgets/0.4.3/source/docs/guide/setup/ios.md,
    https://ibl.ai/developer/os/tauri-ios-setup.md
  - **[UNVERIFIED]** that CarPlay scenes and watch targets can be kept in the `project.yml` itself. No Tauri example
    was found. A spike decides how GLUE keeps them.
- **Background audio:** the WebView's JavaScript can be suspended in the background. Players that keep playing do it
  natively:
  - `AVAudioSession` `.playback` and Background Modes → Audio;
  - `MPNowPlayingInfoCenter` and `MPRemoteCommandCenter` for the lock screen;
  - examples: `tauri-plugin-native-audio`, `tauri-plugin-media-session`.
  - Sources: https://docs.rs/crate/tauri-plugin-native-audio/1.0.5,
    https://docs.rs/crate/tauri-plugin-media-session/0.2.3,
    https://developer.apple.com/documentation/avfoundation/configuring-your-app-for-media-playback.md
  - This matches the phone web app's limit (features/phone-app.md): audio stops when the screen locks.

## CarPlay
- **An entitlement from Apple:**
  - requested through the CarPlay contact form, agreeing to the CarPlay Entitlement Addendum, per category (Audio for
    GLUE);
  - Apple reviews each request; once granted, it's added to the developer account as a managed capability;
  - the App ID then carries it, and a **manually chosen** provisioning profile is needed (automatic signing doesn't
    install the app in CarPlay);
  - without the entitlement the CarPlay simulator doesn't show the app;
  - from iOS 27, CarPlay development needs an iPhone connected to the Mac and the CarPlay Simulator app.
  - Sources: https://developer.apple.com/documentation/carplay/requesting-carplay-entitlements.md,
    https://developer.apple.com/documentation/carplay/preparing-your-ios-app-for-carplay-development.md,
    https://developer.apple.com/documentation/carplay/testing-your-app-in-carplay-simulator.md
  - **Timing:** forum reports of one to two weeks with no answer, and of profiles missing the entitlement after
    approval (https://developer.apple.com/forums/topics/app-and-system-services/app-and-system-services-carplay).
    **[UNVERIFIED]**: anecdotal. Apply first.
- **An audio app's CarPlay** is a scene of the iPhone app: `CPTemplateApplicationScene` with a scene delegate in the
  Info.plist's scene manifest. It plays through the phone app's own audio session.
  https://createwithswift.com/creating-carplay-apps-within-a-swiftui-app-lifecyle

## TestFlight
- **Platforms:** iOS, iPadOS, tvOS, watchOS (and macOS, visionOS).
  - Source: https://developer.apple.com/help/app-store-connect/test-a-beta-version/overview-of-testflight/
  - A watch app ships inside the iPhone app's build.
- **Review:**
  - internal testers (members of the developer team, up to 100) don't need Beta App Review;
  - external testers do, for a version's first build.
  - **[UNVERIFIED]** whether an internal-only first build is reviewed: the forums say no.
  - Source: https://help.apple.com/xcode/mac/current/en.lproj/dev2539d985f.html
- **An Apple Developer Program membership** (US$99/year) is needed for TestFlight and for the CarPlay entitlement.
  https://developer.apple.com/programs/enroll/

## Without the paid membership (a free Apple ID in Xcode)
- Xcode installs on your own devices with a free Apple ID: a "Personal Team".
  - The provisioning profile expires after **7 days**: build and install again.
  - At most **10 App IDs** at a time (each expiring after 7 days), **3 test devices per platform**, and 3 apps per
    device.
  - No distribution: no TestFlight, no App Store.
  - Sources: https://developer.apple.com/support/compare-memberships,
    https://developer.apple.com/forums/thread/733928
  - **[UNVERIFIED]:** which capabilities a Personal Team can't use. iCloud and push notifications are known not to
    work; whether App Groups work needs checking.
- **CarPlay** needs the membership: its entitlement is granted to a developer account.

## Android
- **Phones and tablets:** the same Tauri 2 app.
- **Android Auto,** the counterpart of CarPlay, takes a media app through a `MediaLibraryService` (Media3), with no
  entitlement. **[UNVERIFIED]**: not checked this session; it's standard Android media practice.
- **Android TV** has a WebView, unlike tvOS.
