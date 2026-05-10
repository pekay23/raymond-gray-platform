import Image from "next/image";
import { DisplayHeading, Reveal } from "@/components/public";

const commitments = [
  ["I", "UK-Standard Discipline in Ghana.", "Precision, accountability, and long-term thinking applied consistently across Ghana — international best practice with deep local expertise."],
  ["II", "One partner. One contract. One SLA.", "We don't just supply services. We operate your property as one integrated system — from engineers to canteen to housekeeping to finishing."],
  ["III", "A 60-day workmanship guarantee.", "Every repair and maintenance job carries our 60-day workmanship guarantee. We stand behind the quality of our work, always."],
  ["IV", "Proactive, not reactive.", "Asset Health Indexes, preventive programmes, and capital expenditure planned years ahead — your building gets better over time."],
];

export function CommitmentsSection() {
  return (
    <section className="relative overflow-hidden" data-screen-label="Commitments">
      <div className="relative min-h-[400px] lg:min-h-[460px] mt-0">
        <div className="absolute inset-0 z-0 h-full w-full">
          <Image
            src="/images/sections/home/commitments.webp"
            alt="Modern commercial building exterior at golden hour"
            fill
            sizes="100vw"
            className="object-cover object-top"
          />
        </div>
        <div className="absolute inset-0 bg-linear-to-r from-white via-white/70 via-30% to-transparent" />
        {/* Top fade — dark transition from the previous section */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-linear-to-b from-[#0a0a0a] to-transparent z-1 pointer-events-none" />
        <div className="relative z-10 flex items-center h-full min-h-[400px] lg:min-h-[460px] px-(--rg-pad-x)">
          <Reveal>
            <DisplayHeading size="lg" className="max-w-xl">Four <em>commitments</em> we make to every site.</DisplayHeading>
          </Reveal>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-rg-line">
        {commitments.map(([num, title, text], i) => (
          <Reveal key={num} delay={i * 100} variant="fade" className="h-full">
            <div className="p-10 border-r border-b border-rg-line last:lg:border-r-0 md:nth-child(2n):border-r-0 lg:nth-child(2n):border-r min-h-[320px] h-full flex flex-col justify-between">
              <span className="w-14 h-14 border border-rg-line rounded-full flex items-center justify-center text-rg-accent font-display italic text-2xl italic-font shrink-0">
                {num}
              </span>
              <div className="mt-8">
                <DisplayHeading as="h3" size="sm" className="mb-4 m-0">{title}</DisplayHeading>
                <p className="text-sm text-rg-ink-soft leading-relaxed m-0">{text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
