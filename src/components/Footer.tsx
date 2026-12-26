import Image from "next/image";
import Link from "next/link";
import { FOOTER_COLUMNS, SITE } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="bg-[#0a1b1e] text-[#fff4e2]">
      <div aria-hidden className="senja flex h-52 items-end lg:h-72">
        <div data-nav="gelap" className="h-1/2 w-full" />
      </div>
      <div data-nav="gelap">
        <div className="mx-auto max-w-7xl px-4 pt-6 pb-14 lg:px-6">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Image src="logo" alt="Elyra POS" width={140} height={41} className="brightness-0 invert" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
                Aplikasi kasir berbasis cloud untuk mencatat transaksi, mengatur stok, dan membaca laporan usaha, semua dalam satu sistem.
              </p>
            </div>
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-bold">{col.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        target={link.href.startsWith("http") ? "_blank" : undefined}
                        className="text-sm text-white/60 hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/50 md:flex-row">
            <p>© {new Date().getFullYear()} {SITE.name}. Seluruh hak cipta.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
