#!/usr/bin/env bash
# Installs the screenshot build (VITE_HIRZ_SHOTS=1, see src/shots.js) on the largest iPhone.
# The app walks its own screens and logs "hirz-shot <name>" when each one is ready;
# this script waits for that line and takes the screenshot (6.9", App Store size).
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

LOG="$SHOTS/console.txt"
xcrun simctl launch --console-pty "$DEV" "$BUNDLE" > "$LOG" 2>&1 &

taken=""
for _ in $(seq 1 400); do
  sleep 1
  for name in $(grep -ao 'hirz-shot [0-9a-z-]*' "$LOG" | awk '{print $2}'); do
    case " $taken " in *" $name "*) continue ;; esac
    taken="$taken $name"
    [ "$name" = "99-done" ] || { xcrun simctl io "$DEV" screenshot "$SHOTS/$name.png" && echo "shot $name"; }
  done
  case " $taken " in *" 99-done "*) break ;; esac
done
echo "taken:$taken"
exit 0
