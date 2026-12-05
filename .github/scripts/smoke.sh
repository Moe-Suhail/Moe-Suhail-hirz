#!/usr/bin/env bash
# Installs the debug build, walks through the main screens and saves screenshots.
APK="$1"; SHOTS="$2"
PKG=com.mohamedadil.hirz
mkdir -p "$SHOTS"

shot() { adb exec-out screencap -p > "$SHOTS/$1.png"; }

tap() {
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
  adb pull /sdcard/ui.xml /tmp/ui.xml >/dev/null 2>&1
  local xy
  xy=$(python3 - "$1" <<'PY'
import re, sys, xml.etree.ElementTree as ET
want = sys.argv[1]
hits = []
for n in ET.parse("/tmp/ui.xml").iter("node"):
    label = (n.get("text") or "") + " " + (n.get("content-desc") or "")
    if want in label:
        x1, y1, x2, y2 = map(int, re.findall(r"\d+", n.get("bounds")))
        if x2 > x1 and y2 > y1:
            hits.append(((x1 + x2) // 2, (y1 + y2) // 2))
if hits:
    x, y = max(hits, key=lambda p: p[1])
    print(x, y)
PY
)
  if [ -n "$xy" ]; then adb shell input tap $xy; echo "tapped $1 at $xy"; else echo "not found: $1"; fi
}

adb install -r "$APK"
adb logcat -c
adb shell am start -W -n $PKG/.MainActivity
sleep 1; shot 00-splash
sleep 25; shot 01-home

tap "القرآن"; sleep 10; shot 02-quran
tap "الفاتحة"; sleep 15; shot 03-fatiha
adb shell input keyevent KEYCODE_BACK; sleep 3
tap "البقرة"; sleep 15; shot 04-baqara
adb shell input swipe 300 1200 900 1200 200; sleep 10; shot 05-baqara-next
adb shell input keyevent KEYCODE_BACK; sleep 3

tap "الأذكار"; sleep 6; shot 06-adhkar
tap "أذكار الصباح"; sleep 6; shot 07-morning
adb shell input keyevent KEYCODE_BACK; sleep 3
tap "السبحة"; sleep 5; shot 08-tasbeeh
tap "الرئيسية"; sleep 4

adb shell cmd uimode night yes; sleep 8; shot 09-home-dark
adb shell cmd uimode night no; sleep 3

adb shell input keyevent KEYCODE_BACK; sleep 2
adb shell input keyevent KEYCODE_BACK; sleep 2
shot 10-after-back

adb logcat -d -s Capacitor Capacitor/Console chromium AndroidRuntime > "$SHOTS/logcat.txt" || true
adb shell dumpsys package $PKG | grep -E "versionName|versionCode" >> "$SHOTS/logcat.txt" || true
exit 0
