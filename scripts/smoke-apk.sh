#!/usr/bin/env bash
# 에뮬레이터에 APK 를 설치하고, 홈 화면이 보이는지와 뒤로 가기가 앱 안의 이전 화면으로 가는지 확인한다.
set -euo pipefail
apk=$1
pkg=io.github.kimnokdu.dohae
mkdir -p smoke

finish() {
  adb exec-out screencap -p > smoke/last.png || true
  adb logcat -d > smoke/logcat.txt || true
  grep -A20 'FATAL EXCEPTION' smoke/logcat.txt | head -40 || true
  # 결과 파일을 내려받지 못해도 까닭을 알 수 있게, 화면에 있던 글자와 앱의 오류를 로그에도 남긴다.
  if [ "$1" != 0 ]; then
    echo '--- 화면의 글자'; grep -oE '(text|content-desc)="[^"]+"' smoke/ui.xml | head -40 || true
    echo '--- 앱의 오류'; grep -E 'Capacitor|chromium|ANR in|WebView' smoke/logcat.txt | tail -40 || true
  fi
}
trap 'finish $?' EXIT

find_text='
import re, sys, xml.etree.ElementTree as ET
want, exact = sys.argv[1], len(sys.argv) > 2
for node in ET.parse("smoke/ui.xml").iter("node"):
    for text in (node.get("text", "").strip(), node.get("content-desc", "").strip()):
        if text == want if exact else want in text:
            x1, y1, x2, y2 = map(int, re.findall(r"-?\d+", node.get("bounds")))
            print((x1 + x2) // 2, (y1 + y2) // 2)
            sys.exit()
sys.exit(1)
'

# 화면에 글자가 보일 때까지 2분쯤 기다리고, 그 글자의 가운데 좌표를 쓴다. exact 를 붙이면 글자가 똑같아야 한다.
see() {
  for _ in $(seq 1 24); do
    sleep 5
    adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || continue
    adb pull /sdcard/ui.xml smoke/ui.xml >/dev/null 2>&1 || continue
    if python3 -c "$find_text" "$@"; then return 0; fi
  done
  echo "화면에 '$1' 글자가 보이지 않습니다." >&2
  return 1
}

adb shell settings put global hide_error_dialogs 1   # 느린 에뮬레이터의 "응답하지 않음" 창이 앱을 가리지 않게
adb install -r "$apk"
adb logcat -c
adb shell am start -W -n "$pkg/.MainActivity"
see '아직 푼 문제가 없어요'
adb exec-out screencap -p > smoke/home.png

# 아래 메뉴의 "과목"으로 갔다가 뒤로 가기로 홈에 돌아온다.
menu=$(see '과목' exact)
adb shell input tap $menu
see '개 · 문제'
adb shell input keyevent KEYCODE_BACK
see '아직 푼 문제가 없어요'
adb shell pidof "$pkg"
