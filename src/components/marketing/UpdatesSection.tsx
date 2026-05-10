import Link from "next/link";
import { SectionShell, DisplayHeading, Reveal } from "@/components/public";

const updates = [
  ["07.05.2026", "Project · live", "Cantonments tower IFM mobilisation — phase 2 complete."],
  ["02.05.2026", "Open role", "Senior BMS engineer — Accra. Apply by 30 May."],
  ["28.04.2026", "Build my home", "Cape Coast residence — phase 3 weather-tight close-out."],
  ["21.04.2026", "Insight", "Asset Health Index — what 12 months of trend data tells us."],
  ["14.04.2026", "EV · fleet", "Mixed-fleet PPM rollout — first 40 vehicles onboarded."],
];

export function UpdatesSection() {
  return (
    <SectionShell className="pt-0 pb-32" data-screen-label="Updates">
      <div className="max-w-5xl mx-auto text-center mb-16">
        <Reveal delay={200}>
          <DisplayHeading as="h2" size="md" className="m-0 mx-auto max-w-none">
            Live from our portal — projects, posts &amp; open roles.
          </DisplayHeading>
        </Reveal>
      </div>

      <div className="-mx-(--rg-pad-x) px-(--rg-pad-x) border-b border-rg-line">
        <div className="max-w-5xl mx-auto">
          {updates.map(([date, kind, title], i) => (
            <Reveal key={title} delay={i * 80} variant="fade">
              <Link 
                href="/discovery" 
                className="grid grid-cols-1 md:grid-cols-[100px_150px_1fr_100px] items-center gap-6 py-8 border-t border-rg-line hover:px-6 transition-all duration-300 group"
              >
                <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-rg-ink-mute">{date}</span>
                <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-rg-accent font-medium">{kind}</span>
                <DisplayHeading as="h4" size="xs" className="m-0 text-left group-hover:text-rg-accent transition-colors duration-300">{title}</DisplayHeading>
                <span className="text-right font-mono text-[11px] tracking-widest uppercase text-rg-ink-mute group-hover:text-rg-ink transition-colors duration-300">Read ↗</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="mt-12 flex justify-center">
        <Reveal delay={400}>
          <Link href="/discovery" className="rg-btn rg-btn-outline">
            <span>View All Portal Updates</span><span>→</span>
          </Link>
        </Reveal>
      </div>
    </SectionShell>
  );
}
