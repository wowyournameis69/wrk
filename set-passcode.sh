#!/bin/sh
# Sets the passcode WRK asks for when it opens.
# Your typing is hidden, and only a salted SHA-256 hash is saved to lock.js.
cd "$(dirname "$0")" || exit 1
printf "New WRK passcode (6+ characters, typing is hidden): "
stty -echo; read -r P1; stty echo; echo
printf "Type it again: "
stty -echo; read -r P2; stty echo; echo
if [ "$P1" != "$P2" ]; then echo "They don't match. Nothing changed."; exit 1; fi
if [ ${#P1} -lt 6 ]; then echo "Use at least 6 characters. Nothing changed."; exit 1; fi
SALT=$(head -c 16 /dev/urandom | xxd -p)
HASH=$(printf "%s%s" "$SALT" "$P1" | shasum -a 256 | cut -d' ' -f1)
cat > lock.js <<EOF
// WRK passcode. Written by set-passcode.sh. Only a salted hash is stored, never the passcode itself.
// An empty hash means no passcode.
export const LOCK = { salt: "$SALT", hash: "$HASH" };
EOF
# Bump the app version so installed copies pick up the new lock
sed -i '' -E 's/const VERSION = "wrk-v([0-9]+)[^"]*";/const VERSION = "wrk-v\1-'"$(date +%s)"'";/' sw.js
echo "Passcode set. WRK will ask for it when it opens."
