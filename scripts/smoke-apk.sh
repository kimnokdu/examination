#!/usr/bin/env bash
# 에뮬레이터에 APK 를 설치하고 홈 화면의 글자가 실제로 보이는지 확인한다.
set -euo pipefail
apk=$1
pkg=io.github.kimnokdu.dohae
mkdir -p smoke
adb install -r "$apk"
adb logcat -c
adb shell am start -W -n "$pkg/.MainActivity"
found=
for _ in $(seq 1 24); do
  sleep 5
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || continue
  adb pull /sdcard/ui.xml smoke/ui.xml >/dev/null 2>&1 || continue
  # 한글이 &#xxxx; 로 적혀 나오는 기기도 있어 풀어서 찾는다.
  if python3 -c "import html,sys; sys.exit('아직 푼 문제가 없어요' not in html.unescape(open('smoke/ui.xml', encoding='utf-8').read()))"; then found=1; break; fi
done
adb exec-out screencap -p > smoke/home.png || true
adb logcat -d > smoke/logcat.txt || true
if [ -z "$found" ]; then
  echo '홈 화면이 보이지 않습니다.'
  grep -A20 'FATAL EXCEPTION' smoke/logcat.txt | head -40 || true
  exit 1
fi
adb shell pidof "$pkg"
