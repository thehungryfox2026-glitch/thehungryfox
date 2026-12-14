#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_JAR:?Path to API 35 android.jar}"
: "${ANDROID_BUILD_TOOLS:?Path to Android SDK Build Tools 35.0.0}"
: "${APK_KEYSTORE:?Path to a test signing keystore}"
: "${APK_OUTPUT:?Absolute target path for the test APK}"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/classes" "$work/dex"
mapfile -t sources < <(find src -name '*.java' -print | sort)
java --module jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -encoding UTF-8 \
  -bootclasspath "$ANDROID_JAR:$ANDROID_BUILD_TOOLS/core-lambda-stubs.jar" \
  -d "$work/classes" "${sources[@]}"
mapfile -t classes < <(find "$work/classes" -name '*.class' -print)
"$ANDROID_BUILD_TOOLS/d8" --min-api 29 --lib "$ANDROID_JAR" --output "$work/dex" "${classes[@]}"
cp -R res "$work/res"
mkdir -p "$work/res/drawable-nodpi"
cp assets/fox.png "$work/res/drawable-nodpi/fox_logo.png"
"$ANDROID_BUILD_TOOLS/aapt2" compile --dir "$work/res" -o "$work/resources.zip"
"$ANDROID_BUILD_TOOLS/aapt2" link -I "$ANDROID_JAR" --manifest AndroidManifest.xml \
  -A assets -0 wav -o "$work/unsigned.apk" "$work/resources.zip"
python3 - "$work/unsigned.apk" "$work/dex/classes.dex" <<'PY'
import sys
from zipfile import ZIP_STORED, ZipFile
with ZipFile(sys.argv[1], 'a', compression=ZIP_STORED) as apk:
    apk.write(sys.argv[2], 'classes.dex')
PY
"$ANDROID_BUILD_TOOLS/zipalign" -f 4 "$work/unsigned.apk" "$work/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" sign --ks "$APK_KEYSTORE" --ks-key-alias androiddebugkey \
  --ks-pass pass:android --key-pass pass:android --out "$APK_OUTPUT" "$work/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" verify --verbose "$APK_OUTPUT"
