import Image from "next/image";
import { SITE } from "@/lib/site";

export default function Ajakan() {
  return (
    <section className="fajar relative overflow-hidden text-[#fff4e2]">
      {/* Langit fajar gelap di atas dan terang di bawah: menu ikut berganti warna di tengahnya */}
      <div data-nav="gelap" className="absolute inset-x-0 top-0 h-[66%]" />
      <div className="mx-auto max-w-7xl px-4 pt-24 lg:px-6 lg:pt-36">
        <h2 className="text-4xl leading-[1.02] font-extrabold tracking-[-0.04em] text-balance sm:text-5xl lg:text-[clamp(2.8rem,4vw,4rem)]">Punya banyak cabang?</h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-[#fff4e2]/90">
          Kami bantu menyiapkan produk, outlet, dan kru sesuai cara kerja jaringan toko Anda.
        </p>
        <a
          href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex rounded-lg bg-mint px-7 py-4 font-extrabold text-ink transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97]"
        >
          Konsultasi lewat WhatsApp
        </a>
      </div>
      <Image
        src="cabang-3d"
        alt="Tiga kedai dengan warna dinding berbeda, dilihat dari atas"
        width={1920}
        height={760}
        sizes="(min-width: 1024px) 100vw, 190vw"
        className="relative -mt-2 ml-[50%] w-[190vw] max-w-none -translate-x-1/2 [mask-image:linear-gradient(#000_74%,transparent)] lg:-mt-20 lg:w-full"
      />
    </section>
  );
}
