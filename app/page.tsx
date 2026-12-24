import { HeroSection } from "./components/HeroSection";
import { AboutSection } from "./components/AboutSection";
import { TimelineSection } from "./components/TimelineSection";
import { SponsorsSection } from "./components/SponsorsSection";
import { CommunityPartnersSection } from "./components/CommunityPartnersSection";
import { SHOW_ALLIANCE } from "./data/sponsors";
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
      {SHOW_ALLIANCE && <CommunityPartnersSection />}
      {SHOW_ALLIANCE && <SponsorsSection />}
      <FAQSection />
      <Footer />
    </main>
  );
}
