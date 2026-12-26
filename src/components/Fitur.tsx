import Image from "next/image";
import Link from "next/link";

export default function Fitur() {
  return (
    <div id="layanan">
      <section className="overflow-hidden bg-[#f4f1ea] pt-20 lg:pt-32">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
            <h2 className="text-4xl leading-[1.08] font-extrabold tracking-[-0.025em] text-balance text-ink lg:text-6xl">
              Kasir baru pun langsung paham
            </h2>
            <p className="max-w-lg text-lg leading-relaxed text-ink/75">
              Pilih menu dari fotonya, pesanan terkumpul di kanan, lalu checkout. Pesanan yang belum selesai bisa ditahan dulu saat antrean panjang.
            </p>
          </div>
          <div className="layar-panggung mt-12 lg:mt-16">
            <Image
              src="layar-kasir"
              alt="Layar kasir Elyra POS dengan foto menu di kiri dan pesanan aktif di kanan"
              width={2560}
              height={1600}
              sizes="(min-width: 1280px) 1232px, (min-width: 768px) 100vw, 736px"
              className="layar-tegak w-[46rem] max-w-none rounded-t-xl md:w-full shadow-[0_40px_90px_-30px_rgb(15_31_29/0.45)]"
            />
          </div>
        </div>
      </section>

      <section className="bg-white py-20 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-[1.55fr_1fr] lg:gap-16 lg:px-6">
          <Image
            src="layar-stok"
            alt="Daftar stok: Cokelat Panas tersisa 4 dan ditandai menipis"
            width={1960}
            height={1060}
            sizes="(min-width: 1024px) 740px, 100vw"
            className="order-last w-full rounded-lg border border-line lg:order-first"
          />
          <div>
            <h2 className="text-3xl leading-tight font-extrabold tracking-[-0.02em] text-balance text-ink lg:text-4xl">
              Tahu barang menipis sebelum pelanggan bertanya
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              Stok berkurang otomatis setiap transaksi. Tentukan batas aman tiap produk, dan Elyra POS menandai yang perlu dibeli lagi di setiap outlet.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-brand-dark py-20 text-white lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-[1fr_1.2fr] lg:gap-20 lg:px-6">
          <div>
            <h2 className="text-3xl leading-tight font-extrabold tracking-[-0.02em] text-balance lg:text-5xl">
              Tutup toko, laporannya sudah jadi
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-white/80">
              Pendapatan, transaksi, dan metode pembayaran terkumpul sendiri. Buka dari ponsel di rumah, tanpa menunggu rekap kasir.
            </p>
            <Link href="/faq#laporan" className="mt-7 inline-flex min-h-11 items-center font-bold underline decoration-mint decoration-2 underline-offset-8 hover:text-mint">
              Lihat jenis laporannya
            </Link>
          </div>
          <Image
            src="layar-laporan"
            alt="Grafik penjualan tujuh hari terakhir di dashboard Elyra POS"
            width={1282}
            height={760}
            sizes="(min-width: 1024px) 620px, 100vw"
            className="w-full rounded-lg"
          />
        </div>
      </section>

      <section className="bg-[#f1f5f9] py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl leading-tight font-extrabold tracking-[-0.02em] text-balance text-ink lg:text-5xl">
              Denah 3D tadi ada di aplikasinya
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted">
              Susun meja sesuai ruangan Anda, lalu lihat mana yang kosong, terisi, atau sudah dipesan. Pesanan menempel ke mejanya sampai dibayar.
            </p>
          </div>
          <Image
            src="layar-meja"
            alt="Denah meja 3D di Elyra POS: hijau kosong, merah terisi, kuning dipesan"
            width={1160}
            height={760}
            sizes="(min-width: 1024px) 820px, 100vw"
            className="mx-auto mt-6 w-full max-w-[820px] [mask:linear-gradient(90deg,#0000,#000_6%_94%,#0000)_intersect,linear-gradient(#0000,#000_6%_94%,#0000)]"
          />
          <p className="text-center">
            <Link href="/faq#meja" className="inline-flex min-h-11 items-center font-bold text-brand underline decoration-2 underline-offset-8 hover:text-brand-dark">
              Cara kerja manajemen meja
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
