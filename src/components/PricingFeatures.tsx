import { PRICING_FEATURES } from "@/lib/site";

export default function PricingFeatures() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 lg:px-6 lg:pb-24">
      <h2 className="text-center text-2xl font-extrabold text-balance sm:text-3xl lg:text-4xl">Fitur yang tersedia</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {PRICING_FEATURES.map(({ title, features }) => (
          <div key={title} className="rounded-2xl border border-line p-5 lg:p-6">
            <h3 className="font-bold text-ink">{title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {features.map((feature) => (
                <li key={feature} className="flex items-baseline gap-2">
                  <span aria-hidden="true" className="text-brand">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
