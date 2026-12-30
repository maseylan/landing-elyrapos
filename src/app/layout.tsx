import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import PageTransition from "@/components/PageTransition";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Aplikasi kasir untuk restoran, kedai kopi, dan toko | Elyra POS",
  description:
    "Catat penjualan, cek stok, dan lihat laporan toko dari HP atau laptop.",
  openGraph: {
    title: "Elyra POS, aplikasi kasir untuk restoran, kedai kopi, dan toko",
    description:
      "Catat penjualan, cek stok, dan lihat laporan toko dari HP atau laptop.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col text-ink">
        {children}
        <PageTransition />
      </body>
    </html>
  );
}
