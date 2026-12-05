#!/usr/bin/env bash
# Installs the debug build, walks through the main screens and saves screenshots.
APK="$1"; SHOTS="$2"
PKG=com.mohamedadil.hirz
mkdir -p "$SHOTS"
adb install -r "$APK"
adb logcat -c
adb shell am start -W -n $PKG/.MainActivity
sleep 1; adb exec-out screencap -p > "$SHOTS/00-launch.png"
sleep 20
PID=$(adb shell pidof $PKG | tr -d '\r')
adb forward tcp:9222 localabstract:webview_devtools_remote_$PID
python3 .github/scripts/smoke.py "$SHOTS" || echo "smoke.py failed"
adb shell input keyevent KEYCODE_BACK; sleep 2
adb exec-out screencap -p > "$SHOTS/99-after-back.png"
adb logcat -d -s Capacitor Capacitor/Console chromium AndroidRuntime:E > "$SHOTS/logcat.txt" || true
exit 0
