#!/bin/sh
# Fabrica la APK en una computadora que tenga: Node.js 18+, Java 17 y Android Studio (o el Android SDK).
# Uso:   sh construir_apk.sh
set -e
cd "$(dirname "$0")"
npm install --no-audit --no-fund
node construir_www.js
npx cap sync android
cd android
chmod +x gradlew
./gradlew assembleDebug
echo
echo "LISTO. La APK esta en: apk/android/app/build/outputs/apk/debug/app-debug.apk"
