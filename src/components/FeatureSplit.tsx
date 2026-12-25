import Image from "next/image";
import { FEATURES } from "@/lib/site";

export default function FeatureSplit() {
  return (
    <section id="layanan" className="space-y-20 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl space-y-20 px-4 lg:px-6">
        {FEATURES.map((f) => (
          <div
            key={f.eyebrow}
            className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${f.reversed ? "lg:[direction:rtl]" : ""}`}
          >
            <div className="overflow-hidden rounded-2xl shadow-lg lg:[direction:ltr]">
              <Image
                src={f.image}
                alt={f.title}
                width={1280}
                height={800}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="lg:[direction:ltr]">
              <p className="text-sm font-semibold text-brand">{f.eyebrow}</p>
              <h2 className="mt-3 text-2xl font-extrabold leading-snug text-ink sm:text-3xl lg:text-4xl">
                {f.title}
              </h2>
              <p className="mt-4 leading-relaxed text-muted">{f.body}</p>
              {f.link && (
                <a href={f.link.href} className="mt-6 inline-flex font-bold text-brand hover:text-brand-dark">
                  {f.link.label}
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
