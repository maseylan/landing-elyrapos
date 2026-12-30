import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-4 text-center">
      <Image src="logo" alt="Elyra POS" width={140} height={41} className="logo-saja" />
      <h1 className="mt-10 text-3xl font-extrabold text-ink sm:text-4xl">Halaman tidak ditemukan</h1>
      <p className="mt-4 max-w-md leading-relaxed text-muted">
        Alamat yang Anda buka tidak ada atau sudah dipindahkan.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-lg bg-brand px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
      >
        Kembali ke beranda
      </Link>
    </main>
  );
}
