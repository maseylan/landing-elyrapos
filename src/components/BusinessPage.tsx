import Image from "next/image";
import Link from "next/link";
import { SITE, type BusinessPage as BusinessPageData } from "@/lib/site";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingContact from "@/components/FloatingContact";
import SEOArticle from "@/components/SEOArticle";

const demoHref = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappText)}`;

function MainTitle({ text }: { text: string }) {
  return (
    <div className="mx-auto max-w-4xl px-4 text-center lg:px-6">
      <h2 className="text-2xl font-extrabold leading-snug text-ink sm:text-3xl lg:text-4xl">{text}</h2>
    </div>
  );
}

function FeatureBlock({ f, i }: { f: BusinessPageData["features"][number]; i: number }) {
  return (
    <div
      className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${i % 2 === 1 ? "lg:[direction:rtl]" : ""}`}
    >
      <div className="overflow-hidden rounded-2xl shadow-lg lg:[direction:ltr]">
        <Image src={f.image} alt={f.title} width={1280} height={800} sizes="(min-width: 1024px) 600px, 100vw" className="aspect-[8/5] h-full w-full object-cover" />
      </div>
      <div className="lg:[direction:ltr]">
        <h3 className="text-2xl font-extrabold leading-snug text-ink">{f.title}</h3>
        <p className="mt-4 leading-relaxed text-muted">{f.body}</p>
        {f.link && (
          <Link
            href={f.link.href}
            className="mt-6 inline-flex font-bold text-brand hover:text-brand-dark"
          >
            {f.link.label}
          </Link>
        )}
      </div>
    </div>
  );
}

export default function BusinessPage({ page }: { page: BusinessPageData }) {
  return (
    <>
      <Navbar />
      <main>
        <section data-nav="gelap" className="relative flex min-h-[92svh] items-end overflow-hidden bg-[#0a1b1e] text-[#fff4e2] lg:items-center">
          <Image src={page.heroImage} alt={page.eyebrow} fill sizes="max(100vw, 123vh)" priority className="object-cover object-[68%_50%]" />
          {/* Teduh hanya di sisi tulisan dan menu, supaya warna gambarnya tetap utuh */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(10_27_30/0.8),transparent_18%),linear-gradient(0deg,#0a1b1e_10%,rgb(10_27_30/0.86)_44%,transparent_70%)] lg:bg-[linear-gradient(180deg,rgb(10_27_30/0.8),transparent_18%),linear-gradient(0deg,#0a1b1e,transparent_26%),linear-gradient(90deg,rgb(10_27_30/0.94)_14%,rgb(10_27_30/0.66)_40%,transparent_66%)]" />
          <div className="relative mx-auto w-full max-w-7xl px-4 pb-8 lg:px-6 lg:pb-0">
            <h1 className="max-w-[16ch] text-[2.15rem] leading-[1.04] font-extrabold tracking-[-0.04em] text-balance sm:text-5xl lg:text-[clamp(2.8rem,4vw,4rem)]">
              {page.heroTitle}
            </h1>
            <p className="mt-4 max-w-md leading-relaxed text-[#fff4e2]/90 lg:mt-6 lg:text-lg">{page.heroDesc}</p>
            <Link
              href={demoHref}
              target="_blank"
              className="mt-7 inline-flex rounded-lg bg-mint px-7 py-4 font-extrabold text-ink transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97]"
            >
              Jadwalkan Demo
            </Link>
          </div>
        </section>
        <div aria-hidden className="fajar h-44 lg:h-64">
          <div data-nav="gelap" className="h-[66%]" />
        </div>

        {page.statText && (
          <section className="py-16 lg:py-24">
            <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-2 lg:gap-16 lg:px-6">
              <div className="overflow-hidden rounded-2xl shadow-lg">
                <Image src={page.statImage} alt="" width={1280} height={800} sizes="(min-width: 1024px) 600px, 100vw" className="aspect-[8/5] h-full w-full object-cover" />
              </div>
              <p className="text-3xl font-extrabold leading-snug text-ink lg:text-4xl">{page.statText}</p>
            </div>
          </section>
        )}

        <section className={page.statText ? "pb-16 lg:pb-24" : "py-16 lg:py-24"}>
          <MainTitle text={page.mainTitle} />
          <div className="mx-auto mt-12 max-w-7xl space-y-20 px-4 lg:px-6">
            {page.features.map((f, i) => (
              <FeatureBlock key={f.title} f={f} i={i} />
            ))}
          </div>
        </section>

        {page.orderFlow && (
          <section aria-labelledby="alur-pesanan" className="border-y border-ink/10 py-14 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 lg:px-6">
              <h2 id="alur-pesanan" className="text-balance text-2xl font-extrabold text-ink sm:text-3xl">
                {page.orderFlow.title}
              </h2>
              <ol className="mt-8 grid gap-6 md:grid-cols-3" role="list">
                {page.orderFlow.steps.map((step, index) => (
                  <li key={step.title} className="flex gap-4 rounded-2xl border border-ink/10 p-5">
                    <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mint font-bold text-ink">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="font-extrabold text-ink">{step.title}</h3>
                      <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        <SEOArticle article={page.article} />
      </main>
      <Footer />
      <FloatingContact />
    </>
  );
}
