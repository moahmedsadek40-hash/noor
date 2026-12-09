# Third-party notices and data terms

This file records third-party material included in the repository. It supplements `BUILD.md`; it does not replace the notices required by each upstream source.

## Tanzil Quran text

The generated `quran.js` file in `noor/assets/www` contains Tanzil Quran text. Tanzil's text licence allows verbatim copying and distribution, prohibits changing the text, and requires clear source attribution, a link to Tanzil, and reproduction of the following notice in copies and files containing a substantial portion of the text. The text in these generated files has not been modified for this repository.

The following notice is reproduced verbatim from the [Tanzil Text License](https://tanzil.net/docs/text_license):

```text
  Tanzil Quran Text 
  Copyright (C) 2007-2021 Tanzil Project
  License: Creative Commons Attribution 3.0 

  This copy of the Quran text is carefully produced, highly 
  verified and continuously monitored by a group of specialists 
  in Tanzil Project.

  TERMS OF USE:
 
  - Permission is granted to copy and distribute verbatim copies 
    of this text, but CHANGING IT IS NOT ALLOWED.

  - This Quran text can be used in any website or application, 
    provided that its source (Tanzil Project) is clearly indicated, 
    and a link is made to tanzil.net to enable users to keep
    track of changes.

  - This copyright notice shall be included in all verbatim copies 
    of the text, and shall be reproduced appropriately in all files 
    derived from or containing substantial portion of this text.

  Please check updates at: http://tanzil.net/updates/
```

## Adhkar dataset

The app's generated `adhkar.js` data is derived from `rn0x/Adhkar-json`, which describes its data as coming from Hisn al-Muslim. The upstream repository README states that the files have no licence; that statement does not establish a recognized permission to redistribute the dataset. For that reason, `adhkar.js` is not included here. The source repository is https://github.com/rn0x/Adhkar-json. The application expects this data file, so the adhkar sections need a separately obtained, properly licensed data file to be restored. `fetch_media.sh` explains this omission; it does not download or convert the dataset.

## Fonts

The following font files are bundled under the SIL Open Font License, Version 1.1. Their full upstream license texts are included in `licences/`:

- Noto Sans Arabic: Copyright 2022 The Noto Project Authors. Upstream license: https://github.com/google/fonts/blob/main/ofl/notosansarabic/OFL.txt
- Noto Naskh Arabic: Copyright 2022 The Noto Project Authors. Upstream license: https://github.com/google/fonts/blob/main/ofl/notonaskharabic/OFL.txt
- Amiri Quran: Copyright 2010-2022 The Amiri Project Authors. Upstream license: https://github.com/aliftype/amiri/blob/main/OFL.txt

These font files remain under OFL-1.1 and are not relicensed by the project MIT licence.

## Other omitted material

The adhan recordings, mushaf page images and bundled tafsir files are not included. See `BUILD.md` for their sources and the reason they are fetched or supplied separately. The signing keystore is also intentionally omitted and must not be committed.
