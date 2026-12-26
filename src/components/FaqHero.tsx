import Image from "next/image";
import { SITE } from "@/lib/site";

export default function FaqHero() {
  return (
    <>
      <section data-nav="gelap" className="relative flex min-h-[88svh] justify-center overflow-hidden bg-[#0a1b1e] text-center text-[#fff4e2]">
        <Image src="faq-3d" sizes="max(100vw, 157vh)" alt="" fill priority className="object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(10_27_30/0.8),transparent_22%),linear-gradient(0deg,#0a1b1e,transparent_28%),radial-gradient(60%_36%_at_50%_36%,rgb(10_27_30/0.66),transparent)]" />
        <div className="relative mt-[22svh] max-w-4xl px-4 lg:mt-[16svh]">
          <h1 className="text-4xl leading-[1.02] font-extrabold tracking-[-0.04em] text-balance sm:text-5xl lg:text-[clamp(2.8rem,4.4vw,4.4rem)]">
            Temukan jawaban untuk setiap pertanyaan Anda
          </h1>
          <a
            href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex rounded-lg bg-mint px-7 py-4 font-extrabold text-ink transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97]"
          >
            Hubungi Kami
          </a>
        </div>
      </section>
      <div aria-hidden className="fajar h-44 lg:h-64">
        <div data-nav="gelap" className="h-[66%]" />
      </div>
    </>
  );
}
