"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/site";
import imageLoader from "@/lib/image-loader";
import { MEJA_AWAL, PAKET, rupiah, total, type Meja } from "@/components/kafe/menu";
import type { Kafe } from "@/components/kafe/scene";

const STATUS = {
  kosong: { label: "kosong", titik: "bg-mint" },
  terisi: { label: "terisi", titik: "bg-[#ff7a4d]" },
  dipesan: { label: "dipesan", titik: "bg-[#ffc857]" },
};

const poster = (nama: string) => [640, 1080, 1920].map((width) => `${imageLoader({ src: nama, width })} ${width}w`).join(", ");

export default function Hero() {
  const wadah = useRef<HTMLDivElement>(null);
  const kafe = useRef<Kafe | null>(null);
  const [meja, setMeja] = useState(MEJA_AWAL);
  const mejaRef = useRef(meja);
  const [terpilih, setTerpilih] = useState(5);
  const [lunas, setLunas] = useState<Meja | null>(null);
  const [siap, setSiap] = useState(false);
  const paket = useRef(0);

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
    if (m.status !== "terisi") ubah({ ...m, status: "terisi", pesanan: PAKET[paket.current++ % PAKET.length] });
  };

  const bayar = () => {
    const m = mejaRef.current[terpilih - 1];
    setLunas(m);
    ubah({ ...m, status: "kosong", pesanan: [] });
  };

  const pilihRef = useRef(pilih);
  useEffect(() => {
    pilihRef.current = pilih;
  });

  useEffect(() => {
    let batal = false;
    const mulai = async () => {
      const { buatKafe } = await import("@/components/kafe/scene");
      await document.fonts.ready;
      if (batal || !wadah.current) return;
      try {
        const k = buatKafe(wadah.current, {
          tenang: matchMedia("(prefers-reduced-motion: reduce)").matches,
          onPilih: (n) => pilihRef.current(n),
          onSiap: () => setSiap(true),
        });
        mejaRef.current.forEach((m) => k.setMeja(m, true));
        k.pilih(5);
        kafe.current = k;
      } catch (e) {
        // Tanpa WebGL gambar diam dan struknya tetap berfungsi
        console.warn("Kafe 3D tidak bisa dimuat", e);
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

  const aktif = lunas ?? meja[terpilih - 1];

  return (
    <section className="relative overflow-hidden bg-[#0b1c19] text-white lg:h-svh lg:min-h-[680px]" aria-label="Beranda">
      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-24 lg:pointer-events-none lg:flex lg:h-full lg:flex-col lg:justify-center lg:px-6 lg:pt-16 lg:pb-16">
        <div className="max-w-xl lg:max-w-[33rem]">
          <h1 className="text-[2.6rem] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance sm:text-6xl lg:text-[4.1rem]">
            Meja, kasir, dan stok dalam satu layar
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/80 sm:text-lg">
            Elyra POS adalah aplikasi kasir berbasis cloud untuk restoran, kedai kopi, dan toko. Coba langsung: ketuk salah satu meja di kafe ini.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 lg:pointer-events-auto">
            <a
              href={SITE.registerUrl}
              className="rounded-lg bg-mint px-7 py-4 text-base font-bold text-ink transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97]"
            >
              Coba Gratis
            </a>
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 text-base font-bold underline decoration-white/40 decoration-2 underline-offset-8 transition-colors hover:decoration-mint"
            >
              Jadwalkan Demo
            </a>
          </div>
        </div>
      </div>

      <div className="relative mt-4 h-[21rem] sm:h-[28rem] lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
        <picture>
          <source media="(min-width: 1024px)" srcSet={poster("kafe-lebar")} sizes="100vw" />
          <img
            srcSet={poster("kafe-hp")}
            sizes="100vw"
            alt="Kafe dengan lima meja, bar kopi, dan tablet kasir Elyra POS"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        <div ref={wadah} className={`absolute inset-0 transition-opacity duration-500 ${siap ? "opacity-100" : "opacity-0"}`} />
        <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,#0b1c19_8%,rgb(11_28_25/0.82)_30%,transparent_52%)] lg:block" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0b1c19] to-transparent lg:h-40" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0b1c19] to-transparent" />
      </div>

      <div className="pointer-events-none relative z-10 mx-auto max-w-7xl px-4 pb-14 lg:absolute lg:inset-x-0 lg:bottom-0 lg:flex lg:items-end lg:justify-between lg:px-6 lg:pb-9">
        <div className="pointer-events-auto flex justify-between lg:-mx-2 lg:justify-start lg:gap-x-1" role="group" aria-label="Pilih meja">
          {meja.map((m) => (
            <button
              key={m.nomor}
              onClick={() => pilih(m.nomor)}
              aria-pressed={terpilih === m.nomor}
              className={`flex min-h-11 items-center gap-1.5 text-sm lg:gap-2 lg:px-2 font-semibold transition-colors ${terpilih === m.nomor ? "text-white" : "text-white/65 hover:text-white"}`}
            >
              <span className={`h-2.5 w-2.5 rounded-full transition-colors duration-300 ${STATUS[m.status].titik}`} />
              <span className={terpilih === m.nomor ? "underline decoration-2 underline-offset-8" : ""}>Meja {m.nomor}</span>
              <span className="sr-only">, {STATUS[m.status].label}</span>
            </button>
          ))}
        </div>

        <div className="pointer-events-auto mx-auto mt-4 w-full max-w-[19rem] lg:mx-0 lg:mt-0 lg:w-[17.5rem]" aria-live="polite">
          <div key={`${aktif.nomor}-${aktif.pesanan.length}-${total(aktif.pesanan)}`} className="struk bg-[#fbf8f1] px-5 pt-5 pb-8 text-ink">
            <div className="flex items-baseline justify-between border-b border-dashed border-ink/25 pb-2.5">
              <p className="font-extrabold">Kopi Senja</p>
              <p className="text-sm font-semibold">Meja {aktif.nomor}</p>
            </div>
            <ul className="space-y-1.5 py-3 text-sm">
              {aktif.pesanan.map((i) => (
                <li key={i.nama} className="flex justify-between gap-3">
                  <span>
                    <span className="tabular-nums">{i.jumlah}</span> {i.nama}
                  </span>
                  <span className="tabular-nums">{(i.harga * i.jumlah).toLocaleString("id-ID")}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-baseline justify-between border-t border-dashed border-ink/25 pt-2.5 font-extrabold">
              <span>Total</span>
              <span className="text-lg tabular-nums">{rupiah(total(aktif.pesanan))}</span>
            </div>
            {lunas ? (
              <p className="mt-3 min-h-11 text-sm leading-snug text-muted">
                <strong className="cap mr-2 inline-block text-lg font-extrabold tracking-wide text-brand">LUNAS</strong>
                Meja {lunas.nomor} kosong lagi.
              </p>
            ) : (
              <button
                onClick={bayar}
                className="mt-3 min-h-11 w-full rounded-md bg-brand text-sm font-bold text-white transition-[background-color,transform] duration-150 hover:bg-brand-dark active:scale-[0.98]"
              >
                Bayar
              </button>
            )}
            <p className="mt-3 text-center text-xs text-muted">Contoh pesanan, bukan transaksi sungguhan</p>
          </div>
        </div>
      </div>
    </section>
  );
}
