import Navbar from "@/components/Navbar";
import Cerita from "@/components/Cerita";
import JenisUsaha from "@/components/JenisUsaha";
import Ajakan from "@/components/Ajakan";
import FAQAccordion from "@/components/FAQAccordion";
import SEOArticle from "@/components/SEOArticle";
import Footer from "@/components/Footer";
import FloatingContact from "@/components/FloatingContact";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/",
  "Aplikasi kasir untuk restoran, kedai kopi, dan toko | Elyra POS",
  "Catat penjualan, cek stok, dan lihat laporan toko dari HP atau laptop.",
);

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Cerita />
        <JenisUsaha />
        <Ajakan />
        <FAQAccordion />
        <SEOArticle />
      </main>
      <Footer />
      <FloatingContact />
    </>
  );
}
