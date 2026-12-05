#!/bin/sh
# Prints the first physical iPhone (then iPad) the Mac knows, connected by cable or Wi-Fi: its UDID, for devicectl and
# xcodebuild. Fails when there's none. Used by probe.sh and app.sh.
set -eu
LIST=$(mktemp)
trap 'rm -f "$LIST"' EXIT
xcrun devicectl list devices --json-output "$LIST" >/dev/null
python3 - "$LIST" <<'PY'
import json, sys
devs = json.load(open(sys.argv[1]))["result"]["devices"]
def kind(d): return d.get("hardwareProperties", {}).get("deviceType", "")
def real(d): return d.get("hardwareProperties", {}).get("reality") == "physical"
for want in ("iPhone", "iPad"):
    for d in devs:
        if real(d) and kind(d) == want:
            print(d["hardwareProperties"]["udid"]); sys.exit(0)
sys.exit(1)
PY
