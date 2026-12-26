"use client";

import { useState } from "react";
import { FAQ_ITEMS } from "@/lib/site";

export default function FAQAccordion() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto grid max-w-7xl gap-8 px-4 pt-16 pb-12 lg:grid-cols-[5fr_7fr] lg:gap-20 lg:px-6 lg:pt-28 lg:pb-20">
      <h2 className="text-4xl leading-[1.02] font-extrabold tracking-[-0.04em] text-balance sm:text-5xl lg:sticky lg:top-28 lg:self-start lg:text-[clamp(2.8rem,4vw,4rem)]">Masih ada pertanyaan?</h2>
      <div>
        {FAQ_ITEMS.map((item, i) => (
          <div key={item.question}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              className="flex w-full cursor-pointer items-baseline justify-between gap-6 py-4 text-left text-xl leading-snug font-bold tracking-[-0.015em] transition-colors hover:text-brand lg:text-2xl"
            >
              {item.question}
              <svg className={`h-5 w-5 shrink-0 translate-y-0.5 text-brand transition-transform duration-300 ${open === i ? "rotate-45" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden>
                <path d="M12 4v16M4 12h16" strokeLinecap="round" />
              </svg>
            </button>
            <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`} inert={open !== i}>
              <p className="max-w-[62ch] overflow-hidden text-lg leading-relaxed text-[#4d5c58]">
                <span className="block pb-5">{item.answer}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
