import { CDN } from "@/lib/image-loader";

/** Folder berkas 3D di R2. Isinya disimpan browser selamanya, jadi naikkan angkanya tiap kali berkasnya berubah. */
export const ASET = `${CDN}/kafe-1`;
/** Terang asli tiap peta cahaya, keluaran blender/haluskan.py. Harus dari proses yang sama dengan isi ASET. */
export const SKALA_CAHAYA = { matahari: 2.2188, langit: 7.5153, lampu: 3.6093, meja: 1.9949 };

export type Item = { nama: string; harga: number; jumlah: number; stok: number };
export type Meja = { nomor: number; status: "kosong" | "terisi" | "dipesan"; pesanan: Item[]; titik: [number, number, number] };

const aren = (jumlah: number): Item => ({ nama: "Kopi Susu Gula Aren", harga: 22000, jumlah, stok: 64 });
const latte: Item = { nama: "Cafe Latte", harga: 28000, jumlah: 1, stok: 37 };
const matcha: Item = { nama: "Matcha Latte", harga: 30000, jumlah: 1, stok: 26 };
const croissant: Item = { nama: "Croissant Mentega", harga: 24000, jumlah: 1, stok: 9 };
const nasi = (jumlah: number): Item => ({ nama: "Nasi Goreng Kampung", harga: 38000, jumlah, stok: 24 });
const teh: Item = { nama: "Es Teh Lemon", harga: 15000, jumlah: 2, stok: 72 };

/** Pesanan tiap meja, sama dengan sajian yang ada di model 3D. */
export const PESANAN: Item[][] = [
  [nasi(2), teh],
  [latte, croissant],
  [aren(1), matcha, croissant],
  [aren(2), croissant],
  [latte, matcha, croissant, nasi(1)],
  [latte, croissant],
];

const TITIK: Meja["titik"][] = [[2.14, 6.56, 1.1], [3.74, 6.56, 1.1], [5.34, 6.56, 1.1], [2.95, 3.75, 1.1], [5.65, 3.7, 1.1], [4.35, 1.45, 1.1]];
export const MEJA_AWAL: Meja[] = (["terisi", "terisi", "dipesan", "kosong", "terisi", "kosong"] as const).map((status, i) => ({
  nomor: i + 1,
  status,
  pesanan: status === "terisi" ? PESANAN[i] : [],
  titik: TITIK[i],
}));

/** Tengah tiap meja di lantai. */
export const PUSAT = [[1.9, 6.32], [3.5, 6.32], [5.1, 6.32], [2.95, 3.75], [5.65, 3.7], [4.35, 1.45]];

/** Papan tulis di dinding: pojok kiri atasnya di ruangan, ukurannya 2,9 x 1,5 meter. */
export const PAPAN = [5.85, 7.53, 2.92];

/** Tulisan di dinding rak: nama, sisa, dan letaknya di ruangan. */
export const STOK: { nama: string; sisa: number; menipis?: boolean; titik: [number, number, number] }[] = [
  { nama: "Matcha", sisa: 18, titik: [10.35, 4.6, 2.47] },
  { nama: "Arabika Gayo", sisa: 22, titik: [10.35, 4.6, 1.97] },
  { nama: "Cokelat Bubuk", sisa: 4, menipis: true, titik: [10.35, 4.6, 1.37] },
  { nama: "Tumbler", sisa: 12, titik: [10.35, 3.2, 2.47] },
  { nama: "Kue kering", sisa: 15, titik: [10.35, 3.2, 1.97] },
  { nama: "Kopi literan", sisa: 30, titik: [10.35, 3.2, 1.54] },
];

/** Penjualan contoh satu minggu, dalam ribu rupiah. Tinggi tumpukan cangkir di model mengikuti angka ini. */
export const PENJUALAN = ([["Min", 1385], ["Sen", 2146], ["Sel", 1984], ["Rab", 2297], ["Kam", 2761], ["Jum", 2472], ["Sab", 3367]] as const).map(([hari, ribu], i) => ({
  hari,
  ribu,
  titik: [0.25, 3.2 + i * 0.265, 1.075 + 0.084 + (Math.max(2, Math.round(ribu / 280)) - 1) * 0.044] as [number, number, number],
}));

export const total = (items: Item[]) => items.reduce((n, i) => n + i.harga * i.jumlah, 0);
export const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
