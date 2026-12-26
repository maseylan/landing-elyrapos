import Image from "next/image";
import Link from "next/link";
import { MERCHANTS } from "@/lib/site";

export default function JenisUsaha() {
  return (
    <section data-nav="gelap" className="bg-[#0a1b1e] pt-20 text-[#fff4e2] lg:pt-28" aria-labelledby="jenis-usaha">
      <h2 id="jenis-usaha" className="mx-auto max-w-7xl px-4 text-4xl leading-[1.02] font-extrabold tracking-[-0.04em] text-balance sm:text-5xl lg:px-6 lg:text-[clamp(2.8rem,4vw,4rem)]">
        Usaha Anda yang mana?
      </h2>
      {/* Tiap foto larut ke foto sebelumnya, jadi ketiganya terbaca sebagai satu ruangan */}
      <div className="mt-4 flex flex-col lg:mt-2 lg:h-[min(84svh,48rem)] lg:flex-row lg:[mask-image:linear-gradient(transparent,#000_24%)]">
        {MERCHANTS.map((m) => (
          <Link
            key={m.name}
            href={m.href}
            className="group relative h-96 overflow-hidden outline-offset-[-6px] transition-[flex-grow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] max-lg:[mask-image:linear-gradient(transparent,#000_30%)] sm:h-[28rem] lg:h-auto lg:flex-[1_1_0%] lg:not-first:-ml-36 lg:not-first:[mask-image:linear-gradient(90deg,transparent,#000_9rem)] lg:hover:grow-[1.6] lg:focus-visible:grow-[1.6]"
          >
            <Image src={m.image} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
            <span className="absolute inset-0 bg-gradient-to-t from-[#0a1b1e] via-[#0a1b1e]/20 via-45% to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-4 lg:p-6 lg:group-not-first:pl-36">
              <span className="block text-3xl font-extrabold tracking-[-0.03em] lg:text-4xl">{m.name}</span>
              <span className="mt-2 block max-w-xs text-[#fff4e2]/90">{m.body}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
