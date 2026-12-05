#!/bin/bash
# Sets up a Mac to build GLUE's apps (ADR 0210), once, in its Terminal: mobile/README.md's step 3 as a script. Safe to
# run again: each step is skipped when it's already done.
#   curl -fsSL https://raw.githubusercontent.com/joaopmanso/glue/mobile/mobile/scripts/mac-setup.sh -o mac-setup.sh
#   bash mac-setup.sh
# It asks for this Mac's password (for the system settings) and, to download Xcode, for your Apple ID.
# What it can't do (Apple allows these only by hand): signing in to Xcode, and trusting and pairing your devices. It
# says so at the end.
set -euo pipefail
say() { printf '\n\033[1;33m== %s\033[0m\n' "$*"; }
have() { command -v "$1" >/dev/null 2>&1; }

say "GLUE: setting up this Mac to build the apps"
sudo -v
# Keep sudo's permission while this runs (Xcode's download is long).
( while true; do sudo -n true; sleep 50; kill -0 "$$" 2>/dev/null || exit; done ) 2>/dev/null &

say "1. Homebrew (it installs Apple's command-line tools too)"
if ! have brew && [ ! -x /opt/homebrew/bin/brew ]; then
  NONINTERACTIVE=1 /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
fi
eval "$(/opt/homebrew/bin/brew shellenv)"
grep -q 'brew shellenv' ~/.zprofile 2>/dev/null || echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile

say "2. Xcode"
XCODE=$(ls -d /Applications/Xcode*.app 2>/dev/null | sort | tail -1 || true)
if [ -z "$XCODE" ]; then
  # xcodes downloads Xcode from Apple's developer site: it asks for your Apple ID (and its two-factor code).
  brew install xcodesorg/made/xcodes aria2
  xcodes install --latest --experimental-unxip
  XCODE=$(ls -d /Applications/Xcode*.app | sort | tail -1)
fi
echo "Using $XCODE"
sudo xcode-select -s "$XCODE/Contents/Developer"
sudo xcodebuild -license accept
sudo xcodebuild -runFirstLaunch

say "3. The iPhone, Apple Watch and Apple TV platforms (their simulators)"
for p in iOS watchOS tvOS; do
  if xcrun simctl list runtimes | grep -q "^$p "; then echo "$p: already here"; else xcodebuild -downloadPlatform "$p"; fi
done

say "4. Rust"
if ! have rustup && [ ! -x ~/.cargo/bin/rustup ]; then
  curl https://sh.rustup.rs -sSf | sh -s -- -y
fi
. ~/.cargo/env
rustup update stable
rustc --version
# The apps' builders: XcodeGen (GLUE Probe), CocoaPods and Tauri's CLI (GLUE for iPhone: app.sh).
brew install xcodegen cocoapods
have cargo-tauri || cargo install tauri-cli --version "^2.11" --locked

say "5. Remote Login (SSH) and Screen Sharing, so the Windows computer can drive this Mac"
# systemsetup needs Full Disk Access for Terminal on recent macOS; launchctl is the fallback.
if ! sudo systemsetup -setremotelogin on 2>/dev/null; then
  sudo launchctl enable system/com.openssh.sshd || true
  sudo launchctl bootstrap system /System/Library/LaunchDaemons/ssh.plist 2>/dev/null || true
fi
sudo launchctl enable system/com.apple.screensharing || true
sudo launchctl bootstrap system /System/Library/LaunchDaemons/com.apple.screensharing.plist 2>/dev/null || true
if nc -z localhost 22 2>/dev/null; then echo "Remote Login: on"; else
  echo "Remote Login didn't turn on from here: System Settings → General → Sharing → Remote Login → on."
fi

say "6. Staying awake (asleep, it can't build)"
sudo pmset -a sleep 0 disksleep 0 womp 1 autorestart 1
sudo pmset -a displaysleep 15

HOST="$(scutil --get LocalHostName).local"
say "Done. Still by hand:"
cat <<EOF
  1. Xcode → Settings → Accounts → + → Apple Account: sign in (a free Apple ID is fine).
  2. Pair the devices once, as in mobile/README.md step 6:
     - iPhone and iPad: a cable, Trust, then Developer Mode on the device;
     - in Xcode → Window → Devices and Simulators, tick "Connect via network";
     - the Apple Watch: Developer Mode on the watch;
     - the Apple TV: Pair.
  3. On the Windows computer, in Git Bash:
       mobile/scripts/mac-pair.sh $(whoami)@$HOST
EOF
