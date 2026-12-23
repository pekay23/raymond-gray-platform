import { HeroSection } from "@/components/ifm-archive/HeroSection";
import { ServiceStripSection } from "@/components/ifm-archive/ServiceStripSection";
import { FoundationsSection } from "@/components/ifm-archive/FoundationsSection";
import { ApproachSection } from "@/components/ifm-archive/ApproachSection";
import { QuoteSlabSection } from "@/components/ifm-archive/QuoteSlabSection";
import { CommitmentsSection } from "@/components/ifm-archive/CommitmentsSection";
import { MissionVisionSection } from "@/components/ifm-archive/MissionVisionSection";

import { FinalCtaSection } from "@/components/ifm-archive/FinalCtaSection";
import { WhatsAppCTA } from "@/components/ifm-archive";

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
      {/* Historical archive deliberately omits the database-backed live updates feed. */}
      <FinalCtaSection />

      {/* Floating WhatsApp CTA — critical for Ghana/Africa market */}
      <WhatsAppCTA />
    </main>
  );
}
