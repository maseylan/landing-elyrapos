import Image from "next/image";
import { SITE } from "@/lib/site";

export default function Ajakan() {
  return (
    <section className="grid bg-mint text-ink lg:grid-cols-2">
      <div className="px-4 py-16 sm:px-8 lg:py-28 lg:pr-16 lg:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
        <h2 className="text-4xl leading-[1.08] font-extrabold tracking-[-0.025em] text-balance lg:text-5xl">Punya banyak cabang?</h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed">
          Kami bantu menyiapkan produk, outlet, dan kru sesuai cara kerja jaringan toko Anda.
        </p>
        <a
          href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex rounded-lg bg-ink px-7 py-4 font-bold text-white transition-[background-color,transform] duration-150 hover:bg-brand-dark active:scale-[0.97]"
        >
          Konsultasi lewat WhatsApp
        </a>
      </div>
      <div className="relative min-h-72">
        <Image src="kasir-tablet" alt="Kasir melayani pelanggan dengan tablet" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      </div>
    </section>
  );
}
