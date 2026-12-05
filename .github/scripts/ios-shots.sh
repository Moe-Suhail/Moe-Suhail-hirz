#!/usr/bin/env bash
# Installs the screenshot build (VITE_HIRZ_SHOTS=1, see src/shots.js) on the largest iPhone.
# The app walks its own screens and, when each one is ready, asks ios-shot-server.py
# on this machine to take the screenshot (6.9", App Store size).
APP="$1"; SHOTS="$2"
BUNDLE=com.mohamedadil.hirz
mkdir -p "$SHOTS"

DEV=$(xcrun simctl list devices available -j | python3 -c '
import json, sys
devices = json.load(sys.stdin)["devices"]
found = [(rt, d["name"], d["udid"]) for rt, ds in devices.items() if "iOS" in rt for d in ds if d["name"].endswith("Pro Max")]
found.sort()
print(found[-1][2])')
xcrun simctl list devices | grep "$DEV"

xcrun simctl boot "$DEV"
xcrun simctl bootstatus "$DEV" -b
xcrun simctl status_bar "$DEV" override --time "9:41" --dataNetwork wifi --wifiMode active --wifiBars 3 \
  --cellularMode active --cellularBars 4 --batteryState charged --batteryLevel 100
xcrun simctl install "$DEV" "$APP"

python3 .github/scripts/ios-shot-server.py "$DEV" "$SHOTS" &
SERVER=$!
sleep 1
xcrun simctl launch --console-pty "$DEV" "$BUNDLE" > "$SHOTS/console.txt" 2>&1 &

for _ in $(seq 1 400); do
  sleep 1
  [ -f "$SHOTS/.done" ] && break
done
rm -f "$SHOTS/.done"
kill $SERVER 2>/dev/null
ls "$SHOTS"
exit 0
