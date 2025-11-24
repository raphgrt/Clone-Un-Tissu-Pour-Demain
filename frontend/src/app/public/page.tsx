import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import PublicEventsSection from "@/components/PublicEventsSection";
import Footer from "@/components/Footer";

export default function PublicPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <PublicEventsSection />
        <FeaturesSection />
      </main>
      <Footer />
    </div>
  );
}