#!/bin/sh
# Drives the Mac mini from this Windows computer over SSH (ADR 0210): development stays here, the Mac only builds.
# Each command first sends this working tree's crates/ and mobile/ to the Mac as they are (committed or not), then
# runs there in a login shell (so Rust and Xcode are on its path). From Git Bash:
#   mobile/scripts/mac.sh check          the Mac's Xcode, Rust and simulators (nothing sent)
#   mobile/scripts/mac.sh core           build the core for every Apple device (build-core.sh)
#   mobile/scripts/mac.sh test [kind]    build the core, then its tests: all, or macOS, iOS, tvOS or watchOS
#   mobile/scripts/mac.sh probe          GLUE Probe built, signed, installed and opened on the paired iPhone (probe.sh)
#   mobile/scripts/mac.sh app            GLUE for iPhone built, signed, installed and opened on the paired iPhone (app.sh)
#   mobile/scripts/mac.sh devices        the iPhones, iPads, watches and TVs the Mac can install on
#   mobile/scripts/mac.sh unlock         unlock the keychain in an SSH session (signing uses the logged-in session: gui.sh)
#   mobile/scripts/mac.sh run '<cmd>'    any command in the Mac's copy of GLUE
# Settings: MAC (an SSH host, default `glue-mac` from ~/.ssh/config), MAC_DIR (the copy's folder, default `glue`).
set -eu
MAC=${MAC:-glue-mac}
# Keep-alives: a long build can print nothing for minutes, and an idle connection gets dropped.
ssh() { command ssh -o ServerAliveInterval=15 -o ServerAliveCountMax=8 "$@"; }
DIR=${MAC_DIR:-glue}
ROOT=$(cd "$(dirname "$0")/../.." && pwd)

# This working tree's files under these folders (tracked and new, not ignored) to the Mac's copy. Files deleted here
# stay there until `run 'git clean'`-style tidying; the Mac's copy isn't a repository of its own.
send() {
  cd "$ROOT"
  git ls-files -co --exclude-standard -- crates mobile | tar -cf - -T - | ssh "$MAC" "mkdir -p '$DIR' && tar -xf - -C '$DIR'"
}
on() { ssh -t "$MAC" "zsh -lc 'cd \"$DIR\" && $1'"; }

cmd=${1:-}
[ $# -gt 0 ] && shift
case $cmd in
  check) ssh "$MAC" "zsh -lc 'sw_vers; xcodebuild -version; rustc --version; xcrun simctl list runtimes'" ;;
  core) send; on "sh mobile/scripts/build-core.sh" ;;
  test) send; on "sh mobile/scripts/build-core.sh && sh mobile/scripts/test-core.sh ${1:-}" ;;
  probe) send; on "sh mobile/scripts/probe.sh" ;;
  app) send; on "sh mobile/scripts/app.sh" ;;
  devices) ssh "$MAC" "zsh -lc 'xcrun devicectl list devices'" ;;
  unlock) ssh -t "$MAC" "security unlock-keychain login.keychain-db" ;;
  run) send; on "$*" ;;
  *) sed -n '2,13p' "$0"; exit 1 ;;
esac
