# Noor: source, 1.16

**Noor** (نور, package `com.noor.app`) is a lightweight Android Islamic app, and `noor/`
is its complete project folder.

There is **no Gradle**. The build is a plain shell script using the Android SDK command
line tools (aapt2, javac, d8, zipalign, apksigner). The UI is a single WebView that loads
a self-contained HTML/JS/CSS bundle from `assets/www`; the Java layer in `src/` provides
what a web page cannot: alarms and notifications, background adhan playback, the compass,
GPS and the OpenStreetMap request.

## Build

Requirements: JDK 17, Android SDK build-tools 33.0.2 and platform android-33.

    cd noor
    ./build.sh

`build.sh` is written for the machine the app was developed on: it sets `JAVA_HOME` to
`$HOME/noor/jdk-17.0.21.1+2` and expects the project at `~/noor`, with the SDK unpacked at
`noor/sdk`. Edit those first lines if your JDK and SDK live elsewhere. Set `KEYSTORE_PATH`,
`KEYSTORE_PASSWORD`, `KEY_ALIAS` and `KEY_PASSWORD` before building; the script does not
create or store a signing key for you. Keep these credentials private and never commit
them. To install an update over a copy already on a phone, you must sign with the same key
that copy was signed with, otherwise Android refuses the update.

`--version-code` and `--version-name` are set in `build.sh` (16 / 1.16).

## Media that is NOT in this archive, and how the app gets it

The following content is deliberately left out because redistribution rights are unclear, the upstream terms require special handling, or the files are large. `./fetch_media.sh` downloads only the first twenty mushaf pages; other omitted datasets must be obtained separately. The app builds without the omitted files, but the corresponding features will be incomplete. See `README.md` and `THIRD_PARTY.md` for the scope and licensing details.

1. **`res/raw/adhan_1..8.ogg`**: eight adhan recordings. The rights sit with their owners
   and no explicit licence was found for redistributing any of them, so they are not
   included and must not be described as licensed. Voices 1 and 2 are the Makki and Madani
   Haram recordings, voice 3 is Abdulbasit Abdusamad from
   `github.com/Kiwifu/adhan-mp3`, voices 4 to 8 (Muhammad Refaat, Nasr al-Din Tobar,
   Mustafa Ismail, Mahmoud Khalil al-Hussary, Mahmoud Ali al-Banna) are from
   `archive.org/details/oldadhan`. The app reads them from `res/raw` by index, so a build
   without them has a working picker that plays nothing.
2. **`assets/mushaf/p001..p020.png`**: the Madinah mushaf pages that ship inside the APK.
   The King Fahd Complex allows free use of these pages in software and on websites, but
   the images are large binaries and are fetched here instead (QuranHub collection,
   Unlicense). The app ships the first twenty pages and downloads pages 21 to 604 at
   runtime from jsDelivr, falling back to GitHub raw. Without these files the first twenty
   pages are the ones that break, so run the fetch script.
3. **Tafsir data**: the two bundled editions and their upstream data may have differing terms, so they are not included. Obtain and review the applicable terms before adding any edition. The app reports a load error when these files are absent. Other editions may be fetched by the app from their upstream source.
4. **Adhkar data**: generated `assets/www/adhkar.js` data is omitted. The upstream Adhkar-json repository states it has no licence, which does not establish a recognized redistribution grant. See `THIRD_PARTY.md`; the runtime does not include a replacement data file.
5. Not media, also absent: the signing keystore, SDK/JDK, and the `data/` working folder used while preparing text. The generated source files do not include all optional datasets described above.

## Credits

Quran text: Tanzil Uthmani (generated into `assets/www/quran.js` from Tanzil data; keep it verbatim and see the adjacent `TANZIL-TEXT-LICENSE.txt` and `THIRD_PARTY.md` for the required notice, attribution and terms). Adhkar dataset source: Hisn al-Muslim via Adhkar-json, intentionally omitted because the upstream repository states it has no licence. Recitations:
streamed from everyayah.com. Mushaf pages: KFGQPC Madinah mushaf via the QuranHub
collection. Tafsir: spa5k/tafsir_api. Mosque data: OpenStreetMap via Overpass (ODbL) with
Photon as fallback. Radio: إذاعة القرآن الكريم (Cairo). Adhan recordings: as described above, no explicit redistribution licence was found, so they are omitted.
