#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
B=${BUILD_TOOLS:-"$PWD/sdk/android-15"}
A=${ANDROID_JAR:-"$PWD/sdk/android-35/android.jar"}
K=${KEYSTORE:-"$PWD/sdk/local.p12"}
mkdir -p sdk
umask 077
work=$(mktemp -d)
mkdir -p out "$work/classes" "$work/dex"
"$B/aapt" package -f -M AndroidManifest.xml -I "$A" -S res -A assets -F out/base.apk
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -bootclasspath "$B/core-lambda-stubs.jar:$A" -d "$work/classes" Main.java P12Wire.java
"$B/d8" --lib "$A" --min-api 26 --output "$work/dex" "$work/classes"/org/labelforge/studio/*.class
zip -qj out/base.apk "$work/dex/classes.dex"
"$B/zipalign" -f 4 out/base.apk out/aligned.apk
if [ ! -f "$K" ];then
 if [ -n "${KEYSTORE:-}" ]; then echo "Signing key missing" >&2; exit 1; fi
 openssl rand -hex 24 > "$K.pass"
 keytool -genkeypair -keystore "$K" -storepass:file "$K.pass" -alias forge -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=LabelForge Local Test"
fi
"$B/apksigner" sign --ks "$K" --ks-pass file:"$K.pass" --out out/LabelForge.apk out/aligned.apk
"$B/apksigner" verify --verbose out/LabelForge.apk
