#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
flavor="${1:?Choose fire or hisense}"
case "$flavor" in
fire) suffix=firebeta; label="Pixel World TV Beta (Fire)"; slug="Fire-TV"; leanback=false;;
hisense) suffix=tvbeta; label="Pixel World TV Beta"; slug="Android-TV"; leanback=true;;
*) echo 'Choose fire or hisense' >&2; exit 2;;
esac
if [[ "${PIXEL_RADAR_TEST:-0}" == 1 ]]; then
  suffix="${suffix}polish"
  label="Pixel World Dashboard Test"
fi
if [[ "${PIXEL_BOTTOM_TEST:-0}" == 1 ]]; then
  suffix="${suffix}bottom"
  label="Pixel World Bottom Feeds Test"
fi
if [[ "${PIXEL_DAILY_TEST:-0}" == 1 ]]; then
  suffix="${suffix}daily"
  label="Pixel World Daily Tiles Test"
fi
: "${ANDROID_SDK_ROOT:?Set ANDROID_SDK_ROOT to Android SDK}"
: "${PIXEL_SIGNING_KEY:?Set PIXEL_SIGNING_KEY to the local keystore}"
: "${PIXEL_KEY_PASSWORD:?Set PIXEL_KEY_PASSWORD in the build environment}"
BT="${PIXEL_BUILD_TOOLS:-$ANDROID_SDK_ROOT/build-tools/35.0.0}"
JAR="${PIXEL_ANDROID_JAR:-$ANDROID_SDK_ROOT/platforms/android-35/android.jar}"
base="build/$flavor"
mkdir -p "$base"/{compiled,classes,dex,generated,java} artifacts
package="com.anthonybarbour.pixelworldtv.$suffix"
python3 - "$base" "$package" "$label" "$leanback" "$flavor" <<'PY'
from pathlib import Path
import sys
base, package, label, leanback, flavor = sys.argv[1:]
out = Path(base)
s = Path('app/src/main/AndroidManifest.xml').read_text()
s = s.replace('com.anthonybarbour.pixelworldtv.liveplus',package).replace('0.3.1-test','0.5.0-beta.11')
s = s.replace('android:versionCode="1"','android:versionCode="20"')
s = s.replace('Pixel World TV Live Plus',label).replace('Pixel World Live Plus screensaver','Pixel World TV Beta screensaver')
s = s.replace('android.software.leanback" android:required="true"', f'android.software.leanback" android:required="{leanback}"')
if flavor == 'fire':
    s = s.replace('<category android:name="android.intent.category.LEANBACK_LAUNCHER"/>', '<category android:name="android.intent.category.LEANBACK_LAUNCHER"/><category android:name="android.intent.category.LAUNCHER"/>')
(out/'AndroidManifest.xml').write_text(s)
for p in Path('app/src/main/java').rglob('*.java'):
    (out/'java'/p.name).write_text(p.read_text().replace('com.anthonybarbour.pixelworldtv.liveplus',package))
PY
"$BT/aapt2" compile --dir app/src/main/res -o "$base/compiled/resources.zip"
"$BT/aapt2" link -o "$base/unsigned.apk" -I "$JAR" --manifest "$base/AndroidManifest.xml" --java "$base/generated" -A app/src/main/assets "$base/compiled/resources.zip"
find "$base/java" "$base/generated" -name '*.java' > "$base/sources.txt"
if [[ -n "${PIXEL_ECJ_JAR:-}" ]]; then
  java -jar "$PIXEL_ECJ_JAR" -proc:none -1.8 -classpath "$JAR" -d "$base/classes" @"$base/sources.txt"
else
  javac --release 8 -classpath "$JAR" -d "$base/classes" @"$base/sources.txt"
fi
find "$base/classes" -name '*.class' > "$base/classes.txt"
"$BT/d8" --lib "$JAR" --min-api 28 --output "$base/dex" @"$base/classes.txt"
(cd "$base/dex" && zip -q ../unsigned.apk classes.dex)
"$BT/zipalign" -f -p 4 "$base/unsigned.apk" "$base/aligned.apk"
apk="artifacts/Pixel-World-$slug-0.5.0-beta.11.apk"
"$BT/apksigner" sign --v2-signing-enabled true --v3-signing-enabled true --ks "$PIXEL_SIGNING_KEY" --ks-key-alias "${PIXEL_KEY_ALIAS:-pixel-world-beta}" --ks-pass env:PIXEL_KEY_PASSWORD --key-pass env:PIXEL_KEY_PASSWORD --out "$apk" "$base/aligned.apk"
"$BT/apksigner" verify --min-sdk-version 28 --verbose --print-certs "$apk"
"$BT/aapt2" dump badging "$apk"
"$BT/zipalign" -c -p 4 "$apk"
