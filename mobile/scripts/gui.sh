#!/bin/sh
# Runs a command in the Mac's logged-in session instead of the SSH session, and waits for it (ADR 0210).
# Why: macOS gives each SSH session its own keychain access, locked, so signing over SSH fails ("User interaction is not
# allowed") even after `security unlock-keychain`. The logged-in session's keychain is open, so the command runs there,
# as a one-off launchd job; its output comes back here and its exit status is this script's.
#   mobile/scripts/gui.sh '<command>'     (run from the Mac's copy of GLUE; the user must be logged in on the Mac)
set -eu
[ $# -eq 1 ] || { echo "usage: gui.sh '<command>'"; exit 2; }
UID_=$(id -u)
[ "$(stat -f%Su /dev/console)" = "$(id -un)" ] || { echo "Log in on the Mac first (its screen, or Screen Sharing)."; exit 1; }
LABEL=io.github.joaopmanso.glue.gui
WORK=$(mktemp -d)
trap 'launchctl bootout "gui/$UID_/$LABEL" 2>/dev/null || true; rm -rf "$WORK"' EXIT INT TERM
printf '%s\n' "cd '$(pwd)' || exit 1" "$1" > "$WORK/cmd.sh"
printf '%s\n' "zsh -l '$WORK/cmd.sh' > '$WORK/out.log' 2>&1; echo \$? > '$WORK/status'" > "$WORK/job.sh"
cat > "$WORK/job.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array><string>/bin/sh</string><string>$WORK/job.sh</string></array>
  <key>RunAtLoad</key><true/>
  <key>LaunchOnlyOnce</key><true/>
</dict></plist>
EOF
launchctl bootout "gui/$UID_/$LABEL" 2>/dev/null || true
: > "$WORK/out.log"
launchctl bootstrap "gui/$UID_" "$WORK/job.plist"
# Follow the output until the job writes its status.
tail -f "$WORK/out.log" &
TAIL=$!
while [ ! -s "$WORK/status" ]; do sleep 1; done
sleep 1
kill "$TAIL" 2>/dev/null || true
exit "$(cat "$WORK/status")"
