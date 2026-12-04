#!/bin/sh
# Runs GlueCore's Swift tests on this Mac, then on an iPhone, an Apple TV and an Apple Watch simulator (ADR 0210,
# step 0, spike 2). Needs mobile/scripts/build-core.sh first (`mac.sh test` runs both).
#   mobile/scripts/test-core.sh            # all of them
#   mobile/scripts/test-core.sh watchOS    # one kind: macOS, iOS, tvOS or watchOS
set -eu
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
cd "$ROOT/mobile/apple/GlueCore"
ONLY=${1:-}

# The first available simulator of a kind (iPhone, Apple TV, Apple Watch), from simctl's list.
sim() {
  xcrun simctl list devices available -j | python3 -c '
import json, sys
want = sys.argv[1]
devs = json.load(sys.stdin)["devices"]
for runtime in sorted(devs, reverse=True):
    for d in devs[runtime]:
        if d["name"].startswith(want):
            print(d["udid"]); sys.exit(0)
sys.exit(1)' "$1"
}

# The package's scheme with its tests: SwiftPM names it <name>-Package when it makes one, else <name>.
SCHEME=$(xcodebuild -list -json 2>/dev/null | python3 -c '
import json, sys
s = json.load(sys.stdin).get("workspace", {}).get("schemes", [])
print("GlueCore-Package" if "GlueCore-Package" in s else "GlueCore")')

run() {
  kind=$1
  [ -n "$ONLY" ] && [ "$ONLY" != "$kind" ] && return 0
  echo "== $kind"
  case $kind in
    macOS) swift test ;;
    iOS) xcodebuild test -scheme "$SCHEME" -destination "id=$(sim iPhone)" -quiet ;;
    tvOS) xcodebuild test -scheme "$SCHEME" -destination "id=$(sim 'Apple TV')" -quiet ;;
    watchOS) xcodebuild test -scheme "$SCHEME" -destination "id=$(sim 'Apple Watch')" -quiet ;;
  esac
}
for k in macOS iOS tvOS watchOS; do run "$k"; done
echo "GlueCore: all tests passed"
