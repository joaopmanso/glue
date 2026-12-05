# GLUE's apps: iPhone, iPad, CarPlay, Apple Watch, Apple TV, Android

The plan is [ADR 0210](../vault/adr/0210-apps-one-rust-core-web-ui-on-phones-native-swift-elsewhere.md) and
[features/mobile-apps.md](../vault/features/mobile-apps.md). In short:
- **One Rust core** (`crates/glue-mobile`): the library, the player, and GLUE Home's client, under every app.
- **On phones and tablets,** the website's UI in Tauri 2.
- **Native Swift** for CarPlay, the watch and the TV.

## How development works
- **Everything is written, run and tested on the Windows computer:** the Rust core, the website's UI, the docs.
- **The Mac mini only builds and installs.** Xcode exists only for macOS, and Apple offers no way to compile for its
  devices from Windows. So the Windows computer drives the Mac over SSH, the Mac's built-in remote login.
- **`mobile/scripts/mac.sh`** sends the work as it is to the Mac, and runs the build, the tests or an install there.
  The output comes back here.
- **The devices are paired with the Mac** (a cable once, then Wi-Fi), so an install goes Windows → Mac → iPhone without
  touching the Mac.
- **The Mac's screen is needed only now and then** (Xcode's sign-in, a simulator's picture). macOS has Screen Sharing
  built in, so a VNC viewer on Windows opens it.

## What's here
- `apple/GlueCore`: the core as a Swift package. The Apple apps depend on it.
- `scripts/build-core.sh`: builds the core for every Apple device into `apple/GlueCore` (on the Mac).
- `scripts/test-core.sh`: the package's tests on the Mac, then on iPhone, Apple TV and Apple Watch simulators.
- `app`: GLUE for iPhone and iPad (Tauri 2): the live website in an app, with its own sign-in (through Safari) and
  background audio. `scripts/app.sh` builds and installs it (on the Mac).
- `apple/Probe`: GLUE Probe, the first app on the iPhone (the core decoding a song). `scripts/probe.sh`.
- `scripts/mac.sh`: runs those on the Mac mini from Windows.
- CI: `.github/workflows/mobile.yml` builds and tests the core on GitHub's Macs and for Android, on every push to the
  `mobile` branch.

## Setting up (once)
Each step says why. Ask in the session if anything looks different from what's described.

### 1. Start free: your own Apple ID in Xcode (no membership)
Xcode installs apps on your own devices, over the cable or Wi-Fi, with a free Apple ID (a "Personal Team").
- **Each install lasts 7 days:** install again to renew it.
- **At most 3 apps per device,** and 10 app IDs a week.
- **No TestFlight:** installs come from the Mac only.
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

### 3. The Mac mini: one script (sitting at it, about an hour, mostly Xcode's download)
In the Mac's Terminal:
```sh
curl -fsSL https://raw.githubusercontent.com/joaopmanso/glue/mobile/mobile/scripts/mac-setup.sh -o mac-setup.sh
bash mac-setup.sh
```
It asks for the Mac's password, and for your Apple ID to download Xcode. It installs and sets up:
- Homebrew and Apple's command-line tools;
- Xcode, and its iPhone, Apple Watch and Apple TV platforms;
- Rust;
- Remote Login and Screen Sharing, and no sleeping.

It ends by listing what's left by hand (signing in to Xcode, pairing the devices) and the command to run on Windows
next. If any step fails, the manual way is below.

<details><summary>The same by hand</summary>

1. macOS up to date (System Settings → General → Software Update).
2. **Xcode** from the Mac App Store (large). Open it once and let it install its components.
3. Xcode → Settings → **Components**: add the **iOS, watchOS and tvOS** platforms (simulators included).
4. Xcode → Settings → **Accounts**: add your Apple ID (a free one is fine).
5. **Let Windows in:** System Settings → General → **Sharing**:
   - turn on **Remote Login** (that's SSH);
   - turn on **Screen Sharing** (for the occasional look at its screen);
   - note the address Remote Login shows, like `ssh yourname@Your-Mac-mini.local`.
6. **Keep it awake:** System Settings → Energy, turn on "Prevent automatic sleeping when the display is off" and "Wake
   for network access".
7. In Terminal:
   ```sh
   xcode-select --install                    # command-line tools (if it says they're there, fine)
   curl https://sh.rustup.rs -sSf | sh       # Rust: accept the defaults
   ```
   Close and reopen Terminal, then `rustc --version` should say 1.95 or later.
</details>

### 4. Windows: a key to reach the Mac without a password
In Git Bash on the Windows computer, with the address `mac-setup.sh` printed at its end:
```sh
mobile/scripts/mac-pair.sh yourname@Your-Mac-mini.local
```
It makes a key for this computer, adds it to the Mac (asking the Mac's password this once), and names the Mac
`glue-mac` for the other scripts. Check it: `mobile/scripts/mac.sh check` prints the Mac's macOS, Xcode, Rust and
simulators.

<details><summary>The same by hand</summary>

In Git Bash, with the address from step 3.5:
```sh
ssh-keygen -t ed25519 -f ~/.ssh/glue_mac         # Enter for no passphrase, or set one
cat ~/.ssh/glue_mac.pub | ssh yourname@Your-Mac-mini.local 'mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys'
```
That asks for the Mac's password this once. Then add this to `~/.ssh/config` on Windows, so the scripts can say
`glue-mac`:
```
Host glue-mac
  HostName Your-Mac-mini.local
  User yourname
  IdentityFile ~/.ssh/glue_mac
```
</details>

### 5. The core on every Apple device, from Windows (spike 2)
```sh
mobile/scripts/mac.sh test
```
It sends the work, builds the core, and runs its tests on the Mac and on iPhone, Apple TV and Apple Watch simulators.
It ends with "GlueCore: all tests passed". The first build takes a few minutes.

### 5b. A first app on the iPhone, from Windows
```sh
mobile/scripts/mac.sh probe
```
It builds GLUE Probe, signs it with your Apple ID, installs it on the paired iPhone over Wi-Fi and opens it.
- **Stay logged in on the Mac** (its screen can be off): signing needs the keychain, which only the logged-in session has
  open. A remote session's stays locked, even after `mac.sh unlock`.
- **The first time,** the iPhone asks you to trust your developer certificate: Settings → General → VPN & Device
  Management → your Apple ID → Trust.
- **With a free Apple ID** the app stops opening after 7 days: run it again.

### 5c. GLUE on the iPhone, from Windows
```sh
mobile/scripts/mac.sh app
```
It builds GLUE for iPhone (`mobile/app`: the live website in an app), signs it, installs it over Wi-Fi and opens it.
Unlock the iPhone first, or open the app on it afterwards. Sign in with **Sign in with Google**: it goes through Safari
and back ([ADR 0211](../vault/adr/0211-the-phone-app-signs-in-through-safari.md)).

### 6. Your devices, paired with the Mac (once each, at the Mac)
- **iPhone and iPad:**
  - connect each to the Mac with a cable and tap Trust;
  - on the device, Settings → Privacy & Security → **Developer Mode** → on (it restarts);
  - in Xcode → Window → **Devices and Simulators**, select it and tick **Connect via network**;
  - after that, it can be anywhere on the same Wi-Fi.
- **Apple Watch:** it appears under its iPhone in Devices and Simulators. Turn on Developer Mode on the watch too
  (Settings → Privacy & Security).
- **Apple TV:**
  - on the TV, Settings → Remotes and Devices → Remote App and Devices;
  - in Devices and Simulators, choose **Pair** and enter the code the TV shows.
- From Windows, `mobile/scripts/mac.sh devices` lists them all.
- **Which Apple Watch is it?** Settings → General → About → Model. Tell the session: watches before Series 9 (and the
  first SE and Ultra) need an extra build of the core.

### 7. TestFlight (once you have the membership)
- Install **TestFlight** from the App Store on the iPhone, the iPad and the Apple TV. The watch app comes with the
  iPhone's.
- In App Store Connect (https://appstoreconnect.apple.com), create an **API key**:
  - under Users and Access → Integrations → App Store Connect API, role **App Manager**;
  - download the `.p8` file (it can only be downloaded once);
  - note the Key ID and the Issuer ID.
- Keep them on the Mac. The upload is a step of `mac.sh` once the app exists.
