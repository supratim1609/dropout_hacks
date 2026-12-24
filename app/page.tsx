import { HeroSection } from "./components/HeroSection";
import { AboutSection } from "./components/AboutSection";
import { TimelineSection } from "./components/TimelineSection";
import { SponsorsSection } from "./components/SponsorsSection";
import { CommunityPartnersSection } from "./components/CommunityPartnersSection";
import { FAQSection } from "./components/FAQSection";
import { Footer } from "./components/Footer";
import { getTeamData } from "./lib/googleSheets";
import { DailyBugleModal } from "./components/DailyBugleModal";

// Force dynamic rendering if we want real-time updates without building
export const dynamic = 'force-dynamic';

export default async function Home() {
  const allMembers = await getTeamData();

  // Pass all members to the Team Sphere
  const teamMembers = allMembers;

  return (
    <main className="min-h-screen bg-ink overflow-x-clip relative">
      <DailyBugleModal />
      <HeroSection />
      <AboutSection members={teamMembers} />
      <TimelineSection />
      <CommunityPartnersSection />
      <SponsorsSection />
      <FAQSection />
      <Footer />
    </main>
  );
}
