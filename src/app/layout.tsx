import localFont from "next/font/local";
import "./globals.css";
import PageTransition from "@/components/PageTransition";

const jakarta = localFont({
  src: "./fonts/PlusJakartaSans.woff2",
  variable: "--font-sans",
  weight: "200 800",
  display: "swap",
});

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
