import { HeroSection } from "@/components/marketing/HeroSection";
import { ServiceStripSection } from "@/components/marketing/ServiceStripSection";
import { FoundationsSection } from "@/components/marketing/FoundationsSection";
import { ApproachSection } from "@/components/marketing/ApproachSection";
import { QuoteSlabSection } from "@/components/marketing/QuoteSlabSection";
import { CommitmentsSection } from "@/components/marketing/CommitmentsSection";
import { MissionVisionSection } from "@/components/marketing/MissionVisionSection";
import { UpdatesSection } from "@/components/marketing/UpdatesSection";
import { FinalCtaSection } from "@/components/marketing/FinalCtaSection";

export default function Home() {
  return (
    <main className="relative">
      <HeroSection />
      <ServiceStripSection />
      <FoundationsSection />
      <ApproachSection />
      <QuoteSlabSection />
      <CommitmentsSection />
      <MissionVisionSection />
      <UpdatesSection />
      <FinalCtaSection />
    </main>
  );
}
