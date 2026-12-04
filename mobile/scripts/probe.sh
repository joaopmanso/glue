#!/bin/sh
# Builds GLUE Probe (mobile/apple/Probe), signs it with the Mac's Xcode account, installs it on an iPhone or iPad paired
# with the Mac (over Wi-Fi too) and opens it (ADR 0210, step 0). Runs on the Mac; from Windows: `mac.sh probe`.
#   mobile/scripts/probe.sh                 # the first paired iPhone (else iPad)
#   DEVICE=<udid> mobile/scripts/probe.sh   # that one (`mac.sh devices` lists them)
#   TEAM=<team id> …                        # else the first team in Xcode's accounts (a free Personal Team works)
set -eu
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
APP="$ROOT/mobile/apple/Probe"
BUNDLE=io.github.joaopmanso.glue.probe

# The core: the XCFramework the app links (quick when nothing changed).
sh "$ROOT/mobile/scripts/build-core.sh" >/dev/null

TEAM=${TEAM:-$(defaults read com.apple.dt.Xcode IDEProvisioningTeamByIdentifier 2>/dev/null | sed -n 's/.*teamID = \([A-Z0-9]*\);.*/\1/p' | head -1)}
[ -n "$TEAM" ] || { echo "No team: sign in to Xcode → Settings → Accounts with your Apple ID."; exit 1; }

# The device: the first physical iPhone (then iPad) that CoreDevice knows, connected by cable or Wi-Fi.
if [ -z "${DEVICE:-}" ]; then
  LIST=$(mktemp)
  xcrun devicectl list devices --json-output "$LIST" >/dev/null
  DEVICE=$(python3 - "$LIST" <<'EOF'
import json, sys
devs = json.load(open(sys.argv[1]))["result"]["devices"]
def kind(d): return d.get("hardwareProperties", {}).get("deviceType", "")
def ok(d): return d.get("hardwareProperties", {}).get("reality") == "physical"
for want in ("iPhone", "iPad"):
    for d in devs:
        if ok(d) and kind(d) == want:
            print(d["hardwareProperties"]["udid"]); sys.exit(0)
sys.exit(1)
EOF
  ) || { echo "No iPhone or iPad paired: see mobile/README.md step 6."; exit 1; }
  rm -f "$LIST"
fi

cd "$APP"
xcodegen generate --quiet
echo "== Building for $DEVICE (team $TEAM)"
# Signing needs the keychain, open only in the Mac's logged-in session (gui.sh says why).
sh "$ROOT/mobile/scripts/gui.sh" "xcodebuild build -project GlueProbe.xcodeproj -scheme GlueProbe -configuration Debug \
  -destination id=$DEVICE -derivedDataPath build \
  -allowProvisioningUpdates -allowProvisioningDeviceRegistration \
  DEVELOPMENT_TEAM=$TEAM -quiet"
echo "== Installing"
xcrun devicectl device install app --device "$DEVICE" "build/Build/Products/Debug-iphoneos/GLUE Probe.app"
echo "== Opening"
xcrun devicectl device process launch --device "$DEVICE" "$BUNDLE" || {
  echo "Installed, but the iPhone wouldn't open it yet. The first time, trust the developer on the iPhone:"
  echo "Settings → General → VPN & Device Management → your Apple ID → Trust. Then open GLUE Probe."
}
