import Link from "next/link";
import { SectionShell, DisplayHeading, Reveal } from "@/components/public";

import { prisma } from "@/lib/prisma";

export async function UpdatesSection() {
  // Public marketing page — a transient DB error at build/prerender time must
  // not break the whole build. Degrade to no updates instead.
  const liveUpdates = await prisma.newsUpdate
    .findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 5 })
    .catch(() => [] as Awaited<ReturnType<typeof prisma.newsUpdate.findMany>>);

  if (liveUpdates.length === 0) return null;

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
          {liveUpdates.map((item, i) => (
            <Reveal key={item.id} delay={i * 80} variant="fade">
              <Link 
                href="/updates" 
                className="grid grid-cols-1 md:grid-cols-[100px_150px_1fr_100px] items-center gap-6 py-8 border-t border-rg-line hover:px-6 transition-all duration-300 group"
              >
                <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-rg-ink-mute">{item.date}</span>
                <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-rg-accent font-medium">{item.kind}</span>
                <DisplayHeading as="h4" size="xs" className="m-0 text-left group-hover:text-rg-accent transition-colors duration-300">{item.title}</DisplayHeading>
                <span className="text-right font-mono text-[11px] tracking-widest uppercase text-rg-ink-mute group-hover:text-rg-ink transition-colors duration-300">Read ↗</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="mt-12 flex justify-center">
        <Reveal delay={400}>
          <Link href="/updates" className="rg-btn rg-btn-outline">
            <span>View All Portal Updates</span><span>→</span>
          </Link>
        </Reveal>
      </div>
    </SectionShell>
  );
}
