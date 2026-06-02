import { HeroSection } from "@/components/public/HeroSection";
import { ServiceStripSection } from "@/components/public/ServiceStripSection";
import { FoundationsSection } from "@/components/public/FoundationsSection";
import { ApproachSection } from "@/components/public/ApproachSection";
import { QuoteSlabSection } from "@/components/public/QuoteSlabSection";
import { CommitmentsSection } from "@/components/public/CommitmentsSection";
import { MissionVisionSection } from "@/components/public/MissionVisionSection";
import { UpdatesSection } from "@/components/public/UpdatesSection";
import { FinalCtaSection } from "@/components/public/FinalCtaSection";
import { WhatsAppCTA } from "@/components/public";

export default function Home() {
  return (
    <main id="main-content" className="relative">
      <HeroSection />
      <ServiceStripSection />
      <FoundationsSection />
      <ApproachSection />
      <QuoteSlabSection />
      <CommitmentsSection />
      <MissionVisionSection />
      <UpdatesSection />
      <FinalCtaSection />

      {/* Floating WhatsApp CTA — critical for Ghana/Africa market */}
      <WhatsAppCTA />
    </main>
  );
}
