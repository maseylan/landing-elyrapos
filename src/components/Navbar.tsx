"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { NAV_LINKS, NAV_MENUS, SITE } from "@/lib/site";

type Item = string | { label: string; href: string };
const tautan = (menu: (typeof NAV_MENUS)[number]) => menu.children.flatMap((g): Item[] => g.items).map((i) => (typeof i === "string" ? { label: i, href: "/#layanan" } : i));
const keluar = (href: string) => (href.startsWith("http") ? "_blank" : undefined);

/** Menu tanpa bilah: melebur saat gulir turun, muncul saat gulir naik, dan warnanya mengikuti bagian [data-nav="gelap"] di bawahnya. */
export default function Navbar() {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [gelap, setGelap] = useState(true);
  const [diAtas, setDiAtas] = useState(true);
  const [lebur, setLebur] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let lalu = window.scrollY;
    const cek = () => {
      const y = window.scrollY;
      setDiAtas(y < 8);
      setGelap(
        [...document.querySelectorAll('[data-nav="gelap"]')].some((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= 32 && r.bottom > 32;
        }),
      );
      if (Math.abs(y - lalu) < 6 && y > 8) return;
      setLebur(y > lalu && y > 80);
      if (y > lalu) setOpen(null);
      lalu = y;
    };
    cek();
    window.addEventListener("scroll", cek, { passive: true });
    window.addEventListener("resize", cek);
    return () => {
      window.removeEventListener("scroll", cek);
      window.removeEventListener("resize", cek);
    };
  }, []);

  useEffect(() => {
    if (!open && !mobile) return;
    const tutup = () => {
      setOpen(null);
      setMobile(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      headerRef.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
      tutup();
    };
    const onDown = (e: MouseEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) tutup();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    document.documentElement.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
      document.documentElement.style.overflow = "";
    };
  }, [open, mobile]);

  const teks = `transition-colors duration-300 ${gelap ? "text-[#fff4e2] hover:text-[#8ff3cb]" : "text-ink hover:text-brand"}`;

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 transition-[translate,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:translate-y-0 focus-within:opacity-100 ${
        lebur && !mobile ? "-translate-y-6 opacity-0 not-focus-within:pointer-events-none" : ""
      }`}
    >
      {/* Kabut sewarna halaman: isi yang lewat di belakang menu memudar perlahan, tanpa tepi */}
      <div aria-hidden className={`nav-kabut ${gelap ? "text-[#0a1b1e]" : "text-(--background)"}`} data-tampil={open || mobile || !diAtas || undefined} data-buka={mobile ? "penuh" : open ? "daftar" : undefined} />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 lg:h-20 lg:px-6">
        <Link href="/" className="shrink-0">
          <Image src="logo" alt="Elyra POS" width={110} height={30} priority className={`transition-[filter] duration-300 ${gelap ? "brightness-0 invert" : ""}`} />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" onMouseLeave={() => setOpen(null)}>
          {NAV_MENUS.map((menu) => (
            <div key={menu.label} className="relative" onMouseEnter={() => setOpen(menu.label)}>
              <button
                aria-expanded={open === menu.label}
                onClick={() => setOpen(open === menu.label ? null : menu.label)}
                className={`flex cursor-pointer items-center gap-1 px-3 py-3 text-[0.95rem] font-semibold ${teks}`}
              >
                {menu.label}
                <svg className={`h-3.5 w-3.5 transition-transform ${open === menu.label ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                  <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {open === menu.label && (
                <ul className="nav-daftar absolute top-full left-0 w-64 pb-6">
                  {tautan(menu).map((t) => (
                    <li key={t.label}>
                      <Link href={t.href} target={keluar(t.href)} onClick={() => setOpen(null)} className={`block px-3 py-2 text-lg font-bold tracking-[-0.01em] ${teks}`}>
                        {t.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {NAV_LINKS.map((link) => (
            <Link key={link.label} href={link.href} target={keluar(link.href)} className={`px-3 py-3 text-[0.95rem] font-semibold ${teks}`}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-6 lg:flex">
          <Link href={SITE.appUrl} className={`py-3 text-[0.95rem] font-semibold ${teks}`}>
            Log in
          </Link>
          <Link href={SITE.registerUrl} className={`py-3 text-[0.95rem] font-extrabold transition-colors duration-300 ${gelap ? "text-[#5cf0b8] hover:text-white" : "text-brand hover:text-ink"}`}>
            Coba Gratis
          </Link>
        </div>

        <button
          className={`-mr-2.5 flex size-11 items-center justify-center lg:hidden ${teks}`}
          aria-label={mobile ? "Tutup menu" : "Buka menu"}
          aria-expanded={mobile}
          onClick={() => setMobile((v) => !v)}
        >
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            {mobile ? <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /> : <path d="M4 8h16M4 16h16" strokeLinecap="round" />}
          </svg>
        </button>
      </div>

      {mobile && (
        <nav className="nav-daftar h-[calc(100svh-4rem)] overflow-y-auto overscroll-contain px-4 pt-4 pb-10 lg:hidden" onClick={(e) => (e.target as HTMLElement).closest("a") && setMobile(false)}>
          {NAV_MENUS.map((menu) => (
            <div key={menu.label} className="mb-6">
              <p className={`text-sm font-semibold ${gelap ? "text-[#fff4e2]/65" : "text-muted"}`}>{menu.label}</p>
              {tautan(menu).map((t) => (
                <Link key={t.label} href={t.href} target={keluar(t.href)} className={`block py-1.5 text-2xl font-extrabold tracking-[-0.03em] ${teks}`}>
                  {t.label}
                </Link>
              ))}
            </div>
          ))}
          <div className="flex flex-wrap gap-x-7">
            {[...NAV_LINKS, { label: "Log in", href: SITE.appUrl }].map((link) => (
              <Link key={link.label} href={link.href} target={keluar(link.href)} className={`py-2.5 text-lg font-bold ${teks}`}>
                {link.label}
              </Link>
            ))}
          </div>
          <Link href={SITE.registerUrl} className="mt-6 flex min-h-13 items-center justify-center rounded-lg bg-mint text-lg font-extrabold text-ink">
            Coba Gratis
          </Link>
        </nav>
      )}
    </header>
  );
}
