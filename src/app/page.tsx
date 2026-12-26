import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Fitur from "@/components/Fitur";
import JenisUsaha from "@/components/JenisUsaha";
import Ajakan from "@/components/Ajakan";
import FAQAccordion from "@/components/FAQAccordion";
import SEOArticle from "@/components/SEOArticle";
import Footer from "@/components/Footer";
import FloatingContact from "@/components/FloatingContact";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Fitur />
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
