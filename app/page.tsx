import { HeroSection } from "./components/HeroSection";
import { AboutSection } from "./components/AboutSection";
import { TimelineSection } from "./components/TimelineSection";
import { SponsorsSection } from "./components/SponsorsSection";
import { CommunityPartnersSection } from "./components/CommunityPartnersSection";
import { FAQSection } from "./components/FAQSection";
import { Footer } from "./components/Footer";
import { DailyBugleModal } from "./components/DailyBugleModal";

export default function Home() {
  return (
    <main className="min-h-screen bg-ink overflow-x-clip relative">
      <DailyBugleModal />
      <HeroSection />
      <AboutSection />
      <TimelineSection />
      <CommunityPartnersSection />
      <SponsorsSection />
      <FAQSection />
      <Footer />
    </main>
  );
}
