#!/bin/sh
# Builds GLUE for iPhone and iPad (mobile/app, Tauri 2), signs it with the Mac's Xcode account, installs it on the
# paired iPhone (over Wi-Fi too) and opens it (ADR 0210). Runs on the Mac; from Windows: `mac.sh app`.
#   mobile/scripts/app.sh                   # the first paired iPhone (else iPad)
#   DEVICE=<udid> mobile/scripts/app.sh     # that one (`mac.sh devices` lists them)
#   TEAM=<team id> …                        # else the first team in Xcode's accounts (a free Personal Team works)
# Needs Tauri's CLI (`cargo install tauri-cli --version "^2.11" --locked`) and CocoaPods (`brew install cocoapods`).
set -eu
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
APP="$ROOT/mobile/app"
BUNDLE=io.github.joaopmanso.glue

TEAM=${TEAM:-$(defaults read com.apple.dt.Xcode IDEProvisioningTeamByIdentifier 2>/dev/null | sed -n 's/.*teamID = \([A-Z0-9]*\);.*/\1/p' | head -1)}
[ -n "$TEAM" ] || { echo "No team: sign in to Xcode → Settings → Accounts with your Apple ID."; exit 1; }
DEVICE=${DEVICE:-$(sh "$ROOT/mobile/scripts/device.sh")} || { echo "No iPhone or iPad paired: see mobile/README.md step 6."; exit 1; }

cd "$APP"
# The Xcode project, made by Tauri once on this Mac (src-tauri/gen/apple, not in git).
[ -d src-tauri/gen/apple ] || cargo tauri ios init --ci
# The icons (made on Windows by mobile/scripts/icon.mjs) into the project made here, which init alone copies once.
cp src-tauri/icons/ios/*.png src-tauri/gen/apple/Assets.xcassets/AppIcon.appiconset/
echo "== Building (team $TEAM)"
# Signing needs the keychain, open only in the Mac's logged-in session (gui.sh says why).
sh "$ROOT/mobile/scripts/gui.sh" "APPLE_DEVELOPMENT_TEAM=$TEAM cargo tauri ios build --debug --export-method debugging --ci 2>&1 | grep -vE '^ +(Compiling|Checking) '"
BUILT=$(find src-tauri/gen/apple/build -path '*.xcarchive/Products/Applications/*.app' -maxdepth 5 | head -1)
echo "== Installing on $DEVICE"
xcrun devicectl device install app --device "$DEVICE" "$BUILT" | tail -1
echo "== Opening"
xcrun devicectl device process launch --device "$DEVICE" "$BUNDLE" || {
  echo "Installed, but the iPhone didn't open it (the reason is above). If it was locked: unlock it and open the app."
  echo "The first time, trust the developer: Settings → General → VPN & Device Management → your Apple ID → Trust."
}
