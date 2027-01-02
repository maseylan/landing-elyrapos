import { SITE } from "@/lib/site";

export default function PlanCard() {
  return (
    <div className="rounded-2xl border border-brand-dark/20 bg-brand p-6 text-center text-white shadow-xl sm:p-8">
      <p className="text-4xl font-extrabold">Rp0</p>
      <p className="mt-3 text-sm text-white/90">Untuk kasir, stok, dan laporan toko Anda.</p>
      <a
        href={SITE.registerUrl}
        className="mt-6 block rounded-xl bg-white py-3 text-sm font-bold text-brand shadow-sm transition-colors hover:bg-slate-100"
      >
        Daftar gratis
      </a>
    </div>
  );
}
