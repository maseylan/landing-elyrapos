import Image from "next/image";
import { FEATURE_VIDEO } from "@/lib/site";

export default function VideoSection() {
  return (
    <section className="bg-ink py-16 text-white lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-2 lg:gap-16 lg:px-6">
        <div className="overflow-hidden rounded-2xl">
          <Image
            src={FEATURE_VIDEO.image}
            alt=""
            width={1280}
            height={720}
            className="h-full w-full object-cover"
          />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold leading-snug sm:text-3xl lg:text-4xl">
            {FEATURE_VIDEO.title}
          </h2>
          <p className="mt-4 leading-relaxed text-white/70">{FEATURE_VIDEO.body}</p>
          <ul className="mt-6 space-y-3">
            {FEATURE_VIDEO.items.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint/20 text-mint">
                  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                    <path d="m5 13 4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="text-white/85">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
