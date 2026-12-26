export type Item = { nama: string; harga: number; jumlah: number; bentuk: "gelas" | "cangkir" | "piring" | "roti" };
export type Meja = { nomor: number; status: "kosong" | "terisi" | "dipesan"; pesanan: Item[] };

const kopiAren: Item = { nama: "Kopi Susu Gula Aren", harga: 22000, jumlah: 2, bentuk: "gelas" };
const latte: Item = { nama: "Cafe Latte", harga: 28000, jumlah: 1, bentuk: "cangkir" };
const matcha: Item = { nama: "Matcha Latte", harga: 30000, jumlah: 1, bentuk: "cangkir" };
const croissant: Item = { nama: "Croissant Mentega", harga: 24000, jumlah: 1, bentuk: "roti" };
const nasi: Item = { nama: "Nasi Goreng Kampung", harga: 38000, jumlah: 2, bentuk: "piring" };
const teh: Item = { nama: "Es Teh Lemon", harga: 15000, jumlah: 2, bentuk: "gelas" };

export const PAKET: Item[][] = [
  [kopiAren, croissant, matcha],
  [nasi, teh],
  [latte, croissant],
  [nasi, kopiAren, matcha],
];

export const MEJA_AWAL: Meja[] = [
  { nomor: 1, status: "terisi", pesanan: PAKET[1] },
  { nomor: 2, status: "kosong", pesanan: [] },
  { nomor: 3, status: "dipesan", pesanan: [] },
  { nomor: 4, status: "kosong", pesanan: [] },
  { nomor: 5, status: "terisi", pesanan: PAKET[2] },
];

export const total = (items: Item[]) => items.reduce((n, i) => n + i.harga * i.jumlah, 0);
export const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
