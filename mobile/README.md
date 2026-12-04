# GLUE's apps: iPhone, iPad, CarPlay, Apple Watch, Apple TV, Android

The plan is [ADR 0210](../vault/adr/0210-apps-one-rust-core-web-ui-on-phones-native-swift-elsewhere.md) and
[features/mobile-apps.md](../vault/features/mobile-apps.md). In short:
- **One Rust core** (`crates/glue-mobile`): the library, the player, and GLUE Home's client, under every app.
- **On phones and tablets,** the website's UI in Tauri 2.
- **Native Swift** for CarPlay, the watch and the TV.

## What's here
- `apple/GlueCore`: the core as a Swift package. The Apple apps depend on it.
- `scripts/build-core.sh`: builds the core for every Apple device into `apple/GlueCore` (on a Mac).
- `scripts/test-core.sh`: the package's tests on the Mac, then on iPhone, Apple TV and Apple Watch simulators.
- CI: `.github/workflows/mobile.yml` does both on GitHub's Macs, and builds the core for Android, on every push to the
  `mobile` branch.

## Setting up (once, on the Mac mini)
Each step says why. Ask in the session if anything looks different from what's described.

### 1. Start free: your own Apple ID in Xcode (no membership)
Xcode installs apps on your own devices, over the cable or Wi-Fi, with a free Apple ID (a "Personal Team").
- **Each install lasts 7 days:** run it from Xcode again to renew it.
- **At most 3 apps per device,** and 10 app IDs a week.
- **No TestFlight:** installs are from the Mac only.
- **No CarPlay:** its entitlement needs the paid membership and Apple's approval.
- Some capabilities (iCloud, push notifications) aren't available either. GLUE doesn't need them at first.

That's enough for the first steps: the iPhone and iPad app, then the watch and the TV.

### 2. Later: the Apple Developer Program (US$99 a year), and CarPlay
Needed for TestFlight, installs that last, and CarPlay. Join a few weeks before the CarPlay step, because Apple's CarPlay
approval can take weeks.
- **Enrol** at https://developer.apple.com/programs/enroll/ with your Apple ID.
  - As an individual, the apps show your own name: usually done within a day.
  - As an organisation, they show the company's name, need a D-U-N-S number, and take days to weeks.
- **Then ask for CarPlay** at https://developer.apple.com/contact/carplay/:
  - choose **Audio**;
  - describe GLUE as "a music library and DJ set player: the user's own music collection, playlists and mixed sets,
    played from the phone or streamed from their own computer";
  - agree to the CarPlay Entitlement Addendum;
  - Apple answers by email.

### 3. The Mac
1. macOS up to date (System Settings → General → Software Update).
2. **Xcode** from the Mac App Store (large). Open it once and let it install its components.
3. In Xcode → Settings → **Components**, add the **iOS, watchOS and tvOS** platforms (simulators included).
4. Xcode → Settings → **Accounts**: add your Apple ID (a free one is fine to start).
5. In Terminal:
   ```sh
   xcode-select --install                    # command-line tools (if it says they're there, fine)
   curl https://sh.rustup.rs -sSf | sh       # Rust; then open a new Terminal
   rustup update stable                      # 1.95 or later
   brew install node                         # Homebrew from https://brew.sh first, if you don't have it
   ```
6. Get GLUE:
   ```sh
   git clone https://github.com/joaopmanso/glue.git && cd glue && git switch mobile
   ```

### 4. Check the core runs on every Apple device (spike 2)
```sh
sh mobile/scripts/build-core.sh    # a few minutes the first time
sh mobile/scripts/test-core.sh     # the Mac, then iPhone, Apple TV and Apple Watch simulators
```
It ends with "GlueCore: all tests passed". CI runs the same on every push, so this is a check that your Mac is ready.

### 5. Your devices, for testing straight from Xcode
- **iPhone and iPad:**
  - connect each with a cable and tap Trust;
  - then on the device, Settings → Privacy & Security → **Developer Mode** → on (it restarts);
  - in Xcode, Window → Devices and Simulators shows them.
- **Apple Watch:** with its iPhone connected, the watch appears in Devices and Simulators. Turn on Developer Mode on the
  watch too (Settings → Privacy & Security).
- **Apple TV:**
  - on the TV, Settings → Remotes and Devices → Remote App and Devices;
  - in Xcode, Devices and Simulators shows "Pair": enter the code it shows on the TV.
- **Which Apple Watch is it?** Settings → General → About → Model. Tell the session: watches before Series 9 (and the
  first SE and Ultra) need an extra build of the core.

### 6. TestFlight (once you have the membership)
- Install **TestFlight** from the App Store on the iPhone, the iPad and the Apple TV. The watch app comes with the
  iPhone's.
- In App Store Connect (https://appstoreconnect.apple.com), create an **API key** under Users and Access → Integrations
  → App Store Connect API, role **App Manager**. Download the `.p8` file (it can only be downloaded once). Note the
  Key ID and the Issuer ID.
- Add them to the repo's GitHub secrets (Settings → Secrets and variables → Actions):
  - `ASC_KEY_ID`;
  - `ASC_ISSUER_ID`;
  - `ASC_KEY_P8`, the file's text.
  CI then uploads every build of the `mobile` branch to TestFlight, and your devices offer it within minutes.
