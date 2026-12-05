#!/usr/bin/env bash
# Installs the simulator build on the largest iPhone, opens each screen through
# hirz://open/... links and saves screenshots at App Store size (6.9").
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
xcrun simctl launch "$DEV" "$BUNDLE"
sleep 20

shot() { xcrun simctl io "$DEV" screenshot "$SHOTS/$1.png"; }
go() { xcrun simctl openurl "$DEV" "hirz://open$1"; sleep "${3:-8}"; shot "$2"; }

shot 01-home
go /adhkar/morning 02-morning-adhkar
go /quran/page/1 03-mushaf-fatiha 15
go /quran/page/2 04-mushaf-baqarah 15
go /quran/page/300 05-mushaf-page 15
go /tasbeeh 06-tasbeeh
go /adhkar 07-adhkar
go /quran 08-quran-index
go "/?theme=dark" 09-dark-home
go /quran/page/50 10-dark-mushaf 15
go "/adhkar/evening?theme=light" 11-evening-adhkar

xcrun simctl spawn "$DEV" log show --last 10m --style compact --predicate 'process == "App"' > "$SHOTS/log.txt" 2>/dev/null || true
exit 0
