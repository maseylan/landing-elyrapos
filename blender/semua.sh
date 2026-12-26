#!/usr/bin/env bash
# Hitung ulang kafe 3D dari nol. Hasil: kerja/keluar (unggah ke R2: peta ke v1/kafe-1/, isi folder diam/ ke v1/) dan kerja/skala.json (salin ke SKALA_CAHAYA di menu.ts).
# Pemakaian: BLENDER=/path/ke/blender ./semua.sh [ukuran peta=2048] [sampel=176] [sampel foto=80]
# Butuh Blender 4.5, GPU NVIDIA, Chrome, python3 dengan numpy dan pillow, lalu sekali saja dari folder landing:
#   npm i --no-save @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 @gltf-transform/functions@4.5.1 meshoptimizer@1.3.0 puppeteer-core@26.3.0
set -euo pipefail
cd "$(dirname "$0")" && mkdir -p kerja/geo kerja/tex && cp ./*.py ./*.js ./*.mjs ./*.html aset/jakarta.woff2 kerja/ && cp aset/*.png kerja/tex/
cd kerja && export KERJA=$PWD
b() { "${BLENDER:-blender}" -b --factory-startup -P "$@" 2>&1 | grep -E "TERISI|SIMPAN|HALUS|FOTO|rror|line [0-9]" || true; }
python3 tekstur.py && node teks.js
b bangun.py && b geometri.py && node glb.mjs | tail -1
for k in matahari langit lampu meja; do b panggang.py -- $k "${1:-2048}" "${2:-176}"; done
b haluskan.py && node peta.js
for f in "restoran 1920 1440" "kopi 1920 1440" "retail 1920 1440" "harga 1920 1080" "faq 1920 1080" "cabang 1920 768"; do b foto.py -- $f "${3:-80}"; done
node foto.mjs
cat skala.json
