import { pageMetadata } from "@/lib/seo";
import Navbar from "@/components/Navbar";
import PricingHero from "@/components/PricingHero";
import PricingFeatures from "@/components/PricingFeatures";
import Footer from "@/components/Footer";
import FloatingContact from "@/components/FloatingContact";

export const metadata = pageMetadata(
  "/pricing",
  "Harga | Elyra POS",
  "Harga Elyra POS: paket Free berisi semua fitur, paket Enterprise memakai server dan database khusus untuk usaha dengan trafik tinggi.",
);

export default function PricingPage() {
  return (
    <>
      <Navbar />
      <main>
        <PricingHero />
        <PricingFeatures />
      </main>
      <Footer />
      <FloatingContact />
    </>
  );
}
