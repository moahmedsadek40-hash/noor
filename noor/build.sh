#!/bin/bash
set -e
export JAVA_HOME=$HOME/noor/jdk-17.0.21.1+2; export PATH=$JAVA_HOME/bin:$PATH
cd ~/noor
SDK=$PWD/sdk; BT=$SDK/build-tools/33.0.2; AJ=$SDK/platforms/android-33/android.jar
rm -rf out && mkdir -p out/gen out/cls out/res
$BT/aapt2 compile --dir res -o out/res.zip
$BT/aapt2 link -o out/base.apk -I $AJ --manifest AndroidManifest.xml -A assets --java out/gen --min-sdk-version 21 --target-sdk-version 33 --version-code 17 --version-name 1.17 out/res.zip
javac -encoding UTF-8 --release 8 -classpath $AJ -d out/cls $(find src out/gen -name '*.java') 2>&1
$BT/d8 --lib $AJ --min-api 21 --output out $(find out/cls -name '*.class')
cp out/base.apk out/app.apk
(cd out && zip -q -j app.apk classes.dex)
$BT/zipalign -f 4 out/app.apk out/aligned.apk
[ -f YOUR_KEYSTORE.jks ] || keytool -genkeypair -keystore YOUR_KEYSTORE.jks -storepass YOUR_PASSWORD -keypass YOUR_PASSWORD -alias noor -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Noor App"
# Signing: put your own keystore here. To update an installed copy in place you MUST use the same
# keystore the app was originally signed with; otherwise Android refuses the update.
$BT/apksigner sign --ks YOUR_KEYSTORE.jks --ks-pass pass:YOUR_PASSWORD --key-pass pass:YOUR_PASSWORD --out Noor.apk out/aligned.apk
$BT/apksigner verify Noor.apk && ls -la Noor.apk
