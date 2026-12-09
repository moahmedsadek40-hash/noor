#!/bin/bash
# Fetches selected optional files omitted from this source archive. Needs curl.
set -e
cd "$(dirname "$0")"
PG="https://cdn.jsdelivr.net/gh/QuranHub/quran-pages-images@main/ayat/hafs"

mkdir -p noor/assets/mushaf

# The bundled page set contains the first twenty mushaf pages. Pages 21-604 are
# fetched by the app at runtime. Check the upstream terms before redistributing.
for i in $(seq 1 20); do
  n=$(printf "p%03d" "$i")
  [ -f "noor/assets/mushaf/$n.png" ] || curl -fsSL -o "noor/assets/mushaf/$n.png" "$PG/$i.png"
done
echo "mushaf pages 1-20 done"

echo "adhan recordings and tafsir datasets are not included; obtain them separately after reviewing their terms."
echo "adhkar data is not included: upstream source https://github.com/rn0x/Adhkar-json has no recognized redistribution licence."
echo "Do not add assets/www/adhkar.js unless you have permission and suitable licence terms. See THIRD_PARTY.md."
