"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { SITE } from "@/lib/site";
import imageLoader from "@/lib/image-loader";
import { MEJA_AWAL, PAPAN, PENJUALAN, PESANAN, PUSAT, STOK, rupiah, total, type Meja } from "@/components/kafe/menu";
import type { Kafe } from "@/components/kafe/scene";

// Nomor meja memakai warna dan pendar lampu mejanya
const CAHAYA = {
  kosong: "text-[#c4ffe6] [--sinar:34_214_146]",
  terisi: "text-[#ffe6da] [--sinar:255_98_48]",
  dipesan: "text-[#ffeec4] [--sinar:255_170_48]",
};
const OMZET_AWAL = 2567000;
const BAB = ["kafe", "stok", "meja", "kasir", "laporan"];
// Bayangan di sisi tulisan, warnanya diambil dari adegan itu sendiri. Bab pertama sampai ketiga duduk di dinding polos.
const TEDUH = [
  "",
  "portrait:bg-[linear-gradient(0deg,rgb(24_12_6/0.97)_34%,transparent_60%)]",
  "portrait:bg-[linear-gradient(0deg,rgb(10_27_30/0.97)_34%,transparent_56%)]",
  "backdrop-blur-[9px] [mask-image:linear-gradient(90deg,#000_20%,transparent_47%)] bg-[rgb(26_12_24/0.58)] portrait:[mask-image:linear-gradient(0deg,#000_32%,transparent_54%)] portrait:bg-[rgb(26_12_24/0.9)]",
  "bg-[linear-gradient(0deg,#0a1b1e,transparent_14%),linear-gradient(90deg,rgb(5_9_24/0.88)_4%,rgb(5_9_24/0.5)_15%,transparent_27%)] portrait:bg-[linear-gradient(0deg,#0a1b1e,transparent_18%),linear-gradient(0deg,rgb(5_9_24/0.96)_34%,transparent_60%)]",
];
const gambar = (nama: string, ukuran = [640, 1080, 1920]) => ukuran.map((width) => `${imageLoader({ src: `kafe-1/${nama}`, width })} ${width}w`).join(", ");
const baris = (i: number) => ({ "--i": i }) as CSSProperties;
const ringkas = (m: Meja) => (m.status === "terisi" ? `${(total(m.pesanan) / 1000).toLocaleString("id-ID")} rb` : m.status);

/** Angka yang bergulir ke nilai barunya. */
function Angka({ nilai }: { nilai: number }) {
  const [tampil, setTampil] = useState(nilai);
  const kini = useRef(nilai);
  useEffect(() => {
    const dari = kini.current;
    const mulai = performance.now();
    let raf = requestAnimationFrame(function langkah(t) {
      const u = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : Math.min(1, (t - mulai) / 900);
      kini.current = Math.round(dari + (nilai - dari) * (1 - (1 - u) ** 4));
      setTampil(kini.current);
      if (u < 1) raf = requestAnimationFrame(langkah);
    });
    return () => cancelAnimationFrame(raf);
  }, [nilai]);
  return <span className="tabular-nums">{rupiah(tampil)}</span>;
}

export default function Cerita() {
  const akar = useRef<HTMLDivElement>(null);
  const panggung = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const kafe = useRef<Kafe | null>(null);
  const [meja, setMeja] = useState(MEJA_AWAL);
  const mejaRef = useRef(meja);
  const [terpilih, setTerpilih] = useState(5);
  const [lunas, setLunas] = useState<Meja | null>(null);
  const [omzet, setOmzet] = useState(OMZET_AWAL);
  const [siap, setSiap] = useState(false);
  const [gagal, setGagal] = useState(false);
  const [bab, setBab] = useState(0);

  const ubah = (baru: Meja) => {
    mejaRef.current = mejaRef.current.map((m) => (m.nomor === baru.nomor ? baru : m));
    setMeja(mejaRef.current);
    kafe.current?.setMeja(baru);
  };
  const pilih = (nomor: number) => {
    const m = mejaRef.current[nomor - 1];
    setLunas(null);
    setTerpilih(nomor);
    kafe.current?.pilih(nomor);
    if (m.status !== "terisi") ubah({ ...m, status: "terisi", pesanan: PESANAN[nomor - 1] });
  };
  const bayar = () => {
    const m = mejaRef.current[terpilih - 1];
    setLunas(m);
    setOmzet((n) => n + total(m.pesanan));
    ubah({ ...m, status: "kosong", pesanan: [] });
  };

  const pilihRef = useRef(pilih);
  useEffect(() => {
    pilihRef.current = pilih;
  });

  useEffect(() => {
    let batal = false;
    const mulai = async () => {
      // Mode hemat data: cukup gambar diam
      if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return setGagal(true);
      try {
        const { buatKafe } = await import("@/components/kafe/scene");
        if (batal || !panggung.current || !akar.current || !hud.current) return;
        const k = await buatKafe(panggung.current, {
          tenang: matchMedia("(prefers-reduced-motion: reduce)").matches,
          akar: akar.current,
          hud: hud.current,
          onPilih: (n) => pilihRef.current(n),
          onSiap: () => setSiap(true),
        });
        if (batal) return k.tutup();
        mejaRef.current.forEach((m) => k.setMeja(m, true));
        k.pilih(5);
        kafe.current = k;
      } catch (e) {
        // Tanpa WebGL tiap bab memakai gambar diam
        console.warn("Kafe 3D tidak bisa dimuat", e);
        if (!batal) setGagal(true);
      }
    };
    // 3D menunggu halaman selesai dimuat supaya tulisan dan tombol muncul lebih dulu
    const saatMuat = () => setTimeout(mulai, 50);
    if (document.readyState === "complete") saatMuat();
    else addEventListener("load", saatMuat, { once: true });
    return () => {
      batal = true;
      removeEventListener("load", saatMuat);
      kafe.current?.tutup();
      kafe.current = null;
    };
  }, []);

  // Tanpa WebGL: gambar diam dan tulisannya tetap berganti mengikuti gulir
  useEffect(() => {
    const a = akar.current;
    if (!gagal || !a) return;
    const tampilkan = (n: number) => {
      setBab(n);
      a.querySelectorAll<HTMLElement>("[data-di]:not([data-titik])").forEach((el) => {
        el.style.opacity = el.dataset.di === String(n) ? "1" : "0";
        el.style.visibility = el.dataset.di === String(n) ? "visible" : "hidden";
      });
    };
    const io = new IntersectionObserver((e) => e.forEach((x) => x.isIntersecting && tampilkan(Number((x.target as HTMLElement).dataset.bab))), { rootMargin: "-50% 0px -50% 0px" });
    a.querySelectorAll("[data-bab]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [gagal]);

  const aktif = meja[terpilih - 1];

  return (
    <div ref={akar} id="cerita" data-nav="gelap" className="relative bg-[#0a1b1e] text-[#fff4e2]">
      <div className="sticky top-0 h-svh min-h-[34rem] overflow-hidden">
        {(gagal ? BAB : BAB.slice(0, 1)).map((nama, i) => (
          <picture key={nama} className={`absolute inset-0 transition-opacity duration-700 ${!gagal || bab === i ? "opacity-100" : "opacity-0"}`}>
            <source media="(min-aspect-ratio: 105/100)" srcSet={gambar(`${nama}-lebar`)} sizes="max(100vw, 220vh)" />
            <img srcSet={gambar(`${nama}-hp`, [640, 1080])} sizes="max(100vw, 75vh)" alt="" fetchPriority={i ? "auto" : "high"} className="h-full w-full object-cover" />
          </picture>
        ))}
        <div ref={panggung} className={`absolute inset-0 transition-opacity duration-700 ${siap ? "opacity-100" : "opacity-0"}`} />
        {TEDUH.map((kelas, i) => kelas && <div key={BAB[i]} data-di={i} className={`pointer-events-none absolute inset-0 opacity-0 ${kelas}`} />)}

        <div ref={hud} className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${siap ? "opacity-100" : "opacity-0"}`}>
          {/* Pesanan ditulis di papan yang menggantung di dinding kafe */}
          <div data-titik={PAPAN.join()} data-bidang="papan" data-di="0" className="papan-kapur invisible absolute top-0 left-0 h-[300px] w-[580px] origin-top-left" aria-live="polite">
            <div key={`${siap}-${lunas ? "lunas" : terpilih}`} className="flex h-full flex-col px-10 pt-6 pb-4 text-[#f4efe1]">
              {lunas ? (
                <>
                  <p className="kapur text-[4.2rem] leading-none font-extrabold tracking-[-0.03em] text-[#86f5c6]" style={baris(0)}>
                    Lunas
                  </p>
                  <p className="kapur mt-3 text-[1.55rem] leading-snug font-semibold portrait:hidden" style={baris(2)}>
                    Meja {lunas.nomor} kosong lagi. Stok {lunas.pesanan[0].nama} {lunas.pesanan[0].stok} jadi {lunas.pesanan[0].stok - lunas.pesanan[0].jumlah}.
                  </p>
                  <p className="kapur mt-auto text-[1.55rem] font-semibold portrait:text-[2.2rem]" style={baris(4)}>
                    Penjualan hari ini
                  </p>
                  <p className="kapur text-[3.4rem] leading-tight font-extrabold tracking-[-0.03em]" style={baris(5)}>
                    <Angka nilai={omzet} />
                  </p>
                </>
              ) : (
                <>
                  <p className="kapur text-[2.9rem] leading-none font-extrabold tracking-[-0.03em] portrait:text-[4.2rem]" style={baris(0)}>
                    Meja {aktif.nomor}
                  </p>
                  <p className="kapur mt-3 hidden text-[2.4rem] font-semibold portrait:block" style={baris(1)}>
                    {aktif.pesanan.reduce((n, i) => n + i.jumlah, 0)} pesanan
                  </p>
                  <ul className="mt-3 text-[1.6rem] leading-[1.36] font-semibold portrait:hidden">
                    {aktif.pesanan.map((i, k) => (
                      <li key={i.nama} className="kapur flex justify-between gap-6" style={baris(k + 1)}>
                        <span>
                          <span className="tabular-nums">{i.jumlah}</span> {i.nama}
                        </span>
                        <span className="tabular-nums">{(i.harga * i.jumlah).toLocaleString("id-ID")}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={bayar}
                    className="kapur kapur-bayar pointer-events-auto -mx-10 mt-auto flex cursor-pointer items-baseline justify-between px-10 py-1 text-[3.1rem] leading-[1.15] font-extrabold tracking-[-0.03em] text-[#ff9c7a] outline-none portrait:py-3 portrait:text-[3.5rem]"
                    style={baris(aktif.pesanan.length + 1)}
                  >
                    <span>Bayar</span>
                    <span className="tabular-nums">{rupiah(total(aktif.pesanan))}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {meja.map((m) => (
            <button
              key={m.nomor}
              data-titik={m.titik.join()}
              data-di="0"
              onClick={() => pilih(m.nomor)}
              aria-pressed={terpilih === m.nomor}
              className={`hud-cahaya pointer-events-auto invisible absolute top-0 left-0 cursor-pointer outline-none ${CAHAYA[m.status]}`}
            >
              <span
                className={`flex min-h-11 min-w-11 -translate-x-1/2 -translate-y-full flex-col items-center justify-end transition-[scale] duration-300 [transform-origin:50%_100%] ${terpilih === m.nomor ? "scale-125" : "hover:scale-110"}`}
              >
                <span aria-hidden className="text-[1.7rem] leading-none font-extrabold tracking-[-0.04em] lg:text-4xl">
                  {m.nomor}
                </span>
                <span className="mt-0.5 text-[0.7rem] leading-none font-bold whitespace-nowrap lg:text-xs">
                  <span className="sr-only">Meja {m.nomor}, </span>
                  {ringkas(m)}
                </span>
              </span>
            </button>
          ))}

          {/* Di denah, meja menyala sesuai statusnya dan angkanya tercetak gelap di permukaan meja */}
          {meja.map((m) => (
            <button
              key={`denah-${m.nomor}`}
              data-titik={`${PUSAT[m.nomor - 1].join()},0.76`}
              data-bidang="meja"
              data-di="2"
              onClick={() => pilih(m.nomor)}
              aria-pressed={terpilih === m.nomor}
              className="hud-denah pointer-events-auto invisible absolute top-0 left-0 origin-top-left cursor-pointer text-[#061416] outline-none"
            >
              <span
                className={`flex size-[150px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center transition-[scale] duration-300 ${terpilih === m.nomor ? "scale-[1.2]" : "hover:scale-110"}`}
              >
                <span aria-hidden className="text-[4.6rem] leading-none font-extrabold tracking-[-0.04em]">
                  {m.nomor}
                </span>
                <span className="mt-1 text-[1.6rem] leading-none font-extrabold whitespace-nowrap">
                  <span className="sr-only">Meja {m.nomor}, </span>
                  {ringkas(m)}
                </span>
              </span>
            </button>
          ))}

          {STOK.map((s) => (
            <div key={s.nama} data-titik={s.titik.join()} data-bidang="rak" data-di="1" className="invisible absolute top-0 left-0 origin-top-left mix-blend-multiply" aria-hidden>
              <div className={`w-max -translate-x-1/2 -translate-y-1/2 ${s.menipis ? "text-center text-[#a3240c]" : "text-[#5a2c14]"}`}>
                {s.menipis ? (
                  <>
                    <p className="text-[5.4rem] leading-[0.85] font-extrabold tracking-[-0.05em]">{s.sisa}</p>
                    <p className="mt-2 text-[1.35rem] leading-tight font-extrabold">{s.nama} hampir habis</p>
                  </>
                ) : (
                  <p className="text-[1.15rem] font-bold">
                    {s.nama} <span className="text-[1.6rem] font-extrabold tabular-nums">{s.sisa}</span>
                  </p>
                )}
              </div>
            </div>
          ))}

          {PENJUALAN.map((h, i) => (
            <div key={h.hari} data-titik={h.titik.join()} data-di="4" className={`hud-cahaya invisible absolute top-0 left-0 ${i === 6 ? "text-[#a6ffdb] [--sinar:34_214_146]" : "text-[#e4ecff] [--sinar:96_140_255]"}`} aria-hidden>
              <p className={`-translate-x-1/2 -translate-y-[130%] text-center leading-none font-extrabold tabular-nums ${i === 6 ? "text-lg lg:text-3xl" : "text-xs lg:text-lg"}`}>
                {(h.ribu / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}
                <span className="mt-1 block text-[0.65rem] font-semibold opacity-80 lg:text-sm">{h.hari}</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none relative z-10 -mt-[max(100svh,34rem)]">
        <section data-bab={0} aria-label="Beranda" className="h-svh min-h-[34rem]">
          <div className="mx-auto max-w-7xl px-4 pt-[5.25rem] lg:px-6 lg:pt-[15svh]">
            <h1 className="max-w-[14ch] text-[2.55rem] leading-[0.98] font-extrabold tracking-[-0.045em] text-balance sm:text-6xl lg:w-fit lg:max-w-[20ch] lg:text-[clamp(3rem,4.9vw,5rem)]">
              Meja, kasir, dan stok dalam satu layar
            </h1>
            <p className="mt-3 max-w-sm text-base leading-normal text-[#fff4e2]/90 sm:text-lg lg:mt-5 lg:max-w-md lg:leading-relaxed">
              Aplikasi kasir berbasis cloud untuk restoran, kedai kopi, dan toko.{gagal ? "" : " Coba di kedai contoh ini: ketuk satu meja, lalu bayar di papannya."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-7">
              <a
                href={SITE.registerUrl}
                className="pointer-events-auto rounded-lg bg-mint px-6 py-3 text-base font-extrabold text-ink transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97] lg:px-7 lg:py-4"
              >
                Daftar gratis
              </a>
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="pointer-events-auto py-3 text-base font-bold transition-colors hover:text-mint"
              >
                Jadwalkan Demo
              </a>
            </div>
          </div>
        </section>

        <div id="layanan">
          <Bab nomor={1} judul="Tahu barang menipis sebelum pelanggan bertanya">
            Stok berkurang otomatis setiap transaksi. Tentukan batas aman tiap produk, dan Elyra POS menandai yang perlu dibeli lagi di setiap outlet.
          </Bab>
          <Bab nomor={2} judul="Denah kafe ini ada di aplikasinya" href="/faq#meja" tautan="Cara kerja manajemen meja">
            Susun meja sesuai ruangan Anda, lalu lihat mana yang kosong, terisi, atau sudah dipesan. Pesanan menempel ke mejanya sampai dibayar.
          </Bab>
          <Bab nomor={3} judul="Kasir baru pun langsung paham">
            Pilih menu dari fotonya, pesanan terkumpul di kanan, lalu bayar. Pesanan yang belum selesai bisa ditahan dulu saat antrean panjang.
          </Bab>
          <Bab nomor={4} judul="Tutup toko, laporannya sudah jadi" href="/faq#laporan" tautan="Lihat jenis laporannya">
            Penjualan, transaksi, dan metode pembayaran terkumpul sendiri. Tujuh tumpuk cangkir itu contoh penjualan seminggu, dalam juta rupiah.
          </Bab>
        </div>
      </div>
    </div>
  );
}

function Bab({ nomor, judul, children, href, tautan }: { nomor: number; judul: string; children: ReactNode; href?: string; tautan?: string }) {
  return (
    <section id={BAB[nomor]} data-bab={nomor} className="h-[170svh]">
      <div className="sticky top-0 flex h-svh items-end pb-7 lg:items-start lg:pt-[30svh] lg:pb-0">
        <div className="mx-auto w-full max-w-7xl px-4 lg:px-6">
          <div data-di={nomor} className="max-w-md">
            <h2 className="text-[2rem] leading-[1.02] font-extrabold tracking-[-0.04em] text-balance sm:text-5xl lg:text-[clamp(2.8rem,4vw,4rem)]">{judul}</h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-[#fff4e2]/90 lg:mt-6 lg:max-w-[21rem] lg:text-lg">{children}</p>
            {href && (
              <Link href={href} className="pointer-events-auto mt-3 inline-flex min-h-11 items-center font-bold text-[#8ff3cb] transition-colors hover:text-white lg:mt-5 lg:text-lg">
                {tautan}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
