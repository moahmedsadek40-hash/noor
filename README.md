# Noor

Noor (نور) is a lightweight Android Islamic app: Quran reading in the Madinah mushaf layout, adhkar with a counter, eight adhan voices, tafsir, Quran search, prayer-time tools, qibla, mosque search, Quran radio, tasbih and a zakat calculator. It works offline, apart from streamed recitation and the mushaf pages it downloads on first use, and it carries no ads.

This repository is the complete source for that single app: package `com.noor.app`. The latest published release is version 1.18 (version code 18), available under Releases; the source tree in this repository corresponds to version 1.17 (version code 17). The source is MIT licensed; the third-party data and fonts keep their own terms, described below.

## Build

The project does not use Gradle. `noor/build.sh` builds the APK with the Android SDK command-line tools (aapt2, javac, d8, zipalign, apksigner) and JDK 17. See [BUILD.md](BUILD.md) for the requirements, the paths the script expects and the signing key you must supply yourself. Never commit a keystore or its passwords.

## Media and data kept out of this repository

Some files are not included because their redistribution terms were not explicit, because their rights belong to other owners, or because they are large. The app can build without them, but some features will have missing content until you obtain and place the files yourself:

- The eight adhan recordings are not included. Their rights belong to their respective owners, and no redistribution licence was established for this repository.
- Mushaf page images and the two pre-bundled tafsir datasets are omitted. See `BUILD.md` for source and runtime behavior details.
- The signing keystore, SDK/JDK and build working data are not included. Create and use your own signing key; the original key is not part of this project.
- `adhkar.js` is omitted because its upstream dataset does not provide a clear, recognized redistribution licence. `fetch_media.sh` names the upstream source and explains that the data must be obtained separately. Do not assume the app's MIT licence applies to that dataset.

`fetch_media.sh` describes the separately sourced files. It does not download the adhan recordings, tafsir or adhkar data automatically. Do not add third-party media or data to a public fork unless its terms permit redistribution and you retain the required notices.

## Third-party notices

The bundled Noto Sans Arabic, Noto Naskh Arabic and Amiri Quran fonts are licensed under SIL Open Font License 1.1. Their notices are in `licences/`. These font files remain under their own licence and are not covered by this project's MIT licence. Tanzil Quran text is included in the generated Quran data; `quran.js` sits beside `TANZIL-TEXT-LICENSE.txt`, and the complete attribution and terms are in `THIRD_PARTY.md`.

The source code and app-specific artwork are under the MIT licence in `LICENSE`, except for third-party components and data that retain their own terms. Tanzil Quran text remains subject to its attribution and no-modification terms; see `THIRD_PARTY.md`. See `licences/` for the font licences before redistributing.

## Project layout

- `noor/`: the app source and its build script.
- `BUILD.md`: detailed build steps, media notes and data credits.
- `fetch_media.sh`: notes and steps for optional files that are not committed.
- `THIRD_PARTY.md`, `licences/`: third-party notices and font licences.

## Features

Noor includes adhkar, Quran reading, streamed recitation, prayer-time tools, qibla, mosque search, radio, tasbih, zakat and adhan alarms. Some features depend on connectivity or on separately supplied media. This repository is provided as source code, not as a promise that every feature works without those omitted files.
