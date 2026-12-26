// Ubah kerja/foto_*.png jadi AVIF semua ukuran di kerja/keluar/diam, siap diunggah ke R2 (v1/<nama>-3d-<lebar>.avif)
import fs from "node:fs";
import sharp from "sharp";
const D = `${process.env.KERJA}/`;
fs.mkdirSync(`${D}keluar/diam`, { recursive: true });
for (const nama of ["restoran", "kopi", "retail", "harga", "faq", "cabang"]) {
  if (!fs.existsSync(`${D}foto_${nama}.png`)) continue;
  // Mesin kopi dan rak dicerminkan ke kanan, sisi kirinya untuk judul
  const asli = sharp(`${D}foto_${nama}.png`).flop(["kopi", "retail"].includes(nama));
  const ukuran = [160, 320, 640, 1080, 1920].map(async (w) => {
    const hasil = await asli.clone().resize(w).avif({ quality: w > 640 ? 58 : 62, effort: 5 }).toFile(`${D}keluar/diam/${nama}-3d-${w}.avif`);
    return `${w}: ${Math.round(hasil.size / 1024)}`;
  });
  console.log(nama, (await Promise.all(ukuran)).join(", "), "KB");
}
