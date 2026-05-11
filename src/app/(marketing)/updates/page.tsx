import Image from "next/image";
import Link from "next/link";
import { SectionShell, DisplayHeading, Reveal } from "@/components/public";

const updates = [
  { date: "07.05.2026", kind: "Project · Live", title: "Cantonments Tower IFM Mobilisation — Phase 2 Complete.", excerpt: "Successful hand-over of integrated facility management systems for the primary tower, covering HVAC automation and 24/7 security concierge integration." },
  { date: "02.05.2026", kind: "Open Role", title: "Senior BMS Engineer — Accra. Apply by 30 May.", excerpt: "We are seeking an experienced Building Management Systems engineer to lead our technical automation team in Accra. British standards experience required." },
  { date: "28.04.2026", kind: "Build My Home", title: "Cape Coast Residence — Phase 3 Weather-Tight Close-Out.", excerpt: "Milestone achieved for our specialist residential commission. Structural shell and roofing completed to bespoke engineering tolerances." },
  { date: "21.04.2026", kind: "Insight", title: "Asset Health Index — What 12 Months of Trend Data Tells Us.", excerpt: "A deep-dive into how predictive maintenance is reducing emergency repair costs by 40% across our primary commercial portfolio." },
  { date: "14.04.2026", kind: "EV · Fleet", title: "Mixed-Fleet PPM Rollout — First 40 Vehicles Onboarded.", excerpt: "Launch of our comprehensive planned preventative maintenance programme for electric and hybrid corporate fleets." },
  { date: "05.04.2026", kind: "Announcement", title: "Raymond Gray Achieves ISO 41001 Certification.", excerpt: "Formal recognition of our commitment to international facility management standards in the West African market." },
];

export default function UpdatesPage() {
  return (
    <main className="bg-rg-bg min-h-screen relative">
      {/* Hero Section */}
      <section className="relative h-[60vh] lg:h-[70vh] flex items-center justify-center text-center overflow-hidden">
        <Reveal variant="img" className="absolute inset-0 z-0 h-full w-full">
          <Image
            src="/images/heros/hero-discovery.webp"
            alt="Technical documentation and engineering planning"
            fill
            sizes="100vw"
            priority
            className="object-cover"
          />
        </Reveal>
        <div className="absolute inset-0 bg-slate-900/60 z-1" />
        
        <div className="relative z-10 max-w-4xl mx-auto px-(--rg-pad-x)">
          <Reveal>
            <DisplayHeading as="h1" size="xl" className="text-white m-0 drop-shadow-sm [&_em]:text-emerald-300">
              Live updates from our <em>technical core</em>.
            </DisplayHeading>
          </Reveal>
        </div>
      </section>

      {/* Content Section */}
      <SectionShell className="py-24 lg:py-32">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col">
            {updates.map((item, idx) => (
              <Reveal key={idx} delay={idx * 50} variant="fade">
                <Link 
                  href="/discovery" 
                  className="group grid grid-cols-1 lg:grid-cols-[140px_1fr] gap-x-12 py-12 border-b border-rg-line last:border-0 hover:px-6 transition-all duration-500"
                >
                  {/* Date/Kind Column */}
                  <div className="flex flex-col gap-2 mb-4 lg:mb-0">
                    <span className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">{item.date}</span>
                    <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent font-bold">{item.kind}</span>
                  </div>

                  {/* Title/Excerpt Column */}
                  <div className="flex flex-col gap-4">
                    <div className="flex justify-between items-start gap-8">
                      <DisplayHeading as="h3" size="sm" className="m-0 leading-tight group-hover:text-rg-accent transition-colors duration-300">
                        {item.title}
                      </DisplayHeading>
                      <span className="text-2xl text-rg-ink-mute group-hover:text-rg-accent group-hover:translate-x-1 transition-all duration-300">→</span>
                    </div>
                    <p className="text-rg-ink-soft leading-relaxed max-w-[65ch]">
                      {item.excerpt}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          <div className="mt-24 text-center">
            <Reveal delay={400}>
              <p className="font-mono text-xs tracking-widest uppercase text-rg-ink-mute mb-10">End of current feed</p>
              <Link href="/discovery" className="rg-btn rg-btn-filled">
                Request Detailed Case Studies <span>→</span>
              </Link>
            </Reveal>
          </div>
        </div>
      </SectionShell>
    </main>
  );
}
