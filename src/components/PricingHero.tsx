import Image from "next/image";
import PlanCard from "@/components/PlanCard";
import { PRICING_PLANS } from "@/lib/site";

export default function PricingHero() {
  return (
    <section>
      <div data-nav="gelap" className="relative h-[460px] overflow-hidden bg-[#0a1b1e] lg:h-[560px]">
        <Image src="harga-3d" sizes="max(100vw, 1000px)" alt="" fill priority className="object-cover max-lg:scale-[1.22]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(10_27_30/0.8),transparent_18%),linear-gradient(0deg,#0a1b1e,transparent_32%)]" />
        {/* Ditulis di papan tulis yang ada di gambar, jadi letaknya mengikuti tengah papan itu */}
        <div className="papan-kapur absolute inset-x-0 top-[46%] mx-auto max-w-[17.5rem] -translate-y-1/2 text-center text-[#f4efe1] lg:max-w-[min(27rem,34vw)]">
          <h1 className="text-[2.1rem] leading-none font-extrabold tracking-[-0.03em] lg:text-[clamp(2.4rem,3.6vw,3.4rem)]">Harga Elyra POS</h1>
          <p className="mt-3 text-sm leading-snug font-semibold text-balance lg:mt-4 lg:text-lg">Semua fitur ada di paket Free. Enterprise untuk trafik tinggi, dengan server dan database khusus.</p>
        </div>
      </div>
      <div className="fajar relative flow-root pb-16 lg:pb-20">
        <div data-nav="gelap" className="absolute inset-x-0 top-0 h-[60%]" />
        <div className="relative mx-auto -mt-20 grid max-w-2xl gap-6 px-4 md:grid-cols-2 lg:px-0">
          {PRICING_PLANS.map((plan) => (
            <PlanCard key={plan.name} plan={plan} />
          ))}
        </div>
      </div>
    </section>
  );
}
