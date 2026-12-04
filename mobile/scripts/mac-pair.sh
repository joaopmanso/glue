#!/bin/sh
# Lets this Windows computer reach the Mac mini without a password (ADR 0210), once, in Git Bash, after
# mac-setup.sh on the Mac:
#   - a key of its own (~/.ssh/glue_mac);
#   - the key added to the Mac (it asks for the Mac's password this once);
#   - `glue-mac` in ~/.ssh/config, the name mac.sh uses.
#   mobile/scripts/mac-pair.sh yourname@Your-Mac-mini.local
set -eu
TARGET=${1:?"usage: mobile/scripts/mac-pair.sh user@host (mac-setup.sh prints it at the end)"}
USER_=${TARGET%@*}
HOST=${TARGET#*@}
KEY="$HOME/.ssh/glue_mac"
mkdir -p "$HOME/.ssh"

[ -f "$KEY" ] || ssh-keygen -t ed25519 -N '' -C "glue-mac $(hostname)" -f "$KEY"
echo "Adding this computer's key to $TARGET (the Mac's password, this once):"
ssh -o StrictHostKeyChecking=accept-new "$TARGET" \
  "mkdir -p ~/.ssh && chmod 700 ~/.ssh && touch ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys && (grep -qF '$(cut -d' ' -f2 "$KEY.pub")' ~/.ssh/authorized_keys || cat >> ~/.ssh/authorized_keys)" < "$KEY.pub"

if ! grep -q '^Host glue-mac$' "$HOME/.ssh/config" 2>/dev/null; then
  printf '\nHost glue-mac\n  HostName %s\n  User %s\n  IdentityFile ~/.ssh/glue_mac\n  ServerAliveInterval 30\n' "$HOST" "$USER_" >> "$HOME/.ssh/config"
fi
echo "Checking: no password asked from here on."
ssh -o BatchMode=yes glue-mac 'sw_vers -productVersion' && echo "glue-mac is ready: try mobile/scripts/mac.sh check"
