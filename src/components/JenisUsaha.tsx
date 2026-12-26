import Image from "next/image";
import Link from "next/link";
import { MERCHANTS } from "@/lib/site";

export default function JenisUsaha() {
  return (
    <section className="bg-ink pt-20 text-white lg:pt-28" aria-labelledby="jenis-usaha">
      <h2 id="jenis-usaha" className="mx-auto max-w-7xl px-4 text-3xl leading-tight font-extrabold tracking-[-0.02em] text-balance lg:px-6 lg:text-5xl">
        Usaha Anda yang mana?
      </h2>
      <div className="mt-10 flex flex-col lg:mt-14 lg:h-[560px] lg:flex-row">
        {MERCHANTS.map((m) => (
          <Link
            key={m.name}
            href={m.href}
            className="group relative h-64 overflow-hidden outline-offset-[-6px] transition-[flex-grow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-80 lg:h-auto lg:flex-[1_1_0%] lg:hover:grow-[1.7] lg:focus-visible:grow-[1.7]"
          >
            <Image src={m.image} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
            <span className="absolute inset-x-0 bottom-0 p-6 lg:p-9">
              <span className="block text-3xl font-extrabold tracking-[-0.02em] lg:text-4xl">{m.name}</span>
              <span className="mt-2 block max-w-xs text-white/85">{m.body}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
