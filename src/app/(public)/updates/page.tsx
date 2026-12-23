export const dynamic = "force-dynamic"; // Live updates read request-scoped PostgreSQL, never build-time production data.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SectionShell, DisplayHeading, Reveal } from "@/components/public";

import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Updates",
  description: "Stay informed with the latest news, project updates, and technical insights from Raymond Gray's facilities management and engineering teams.",
};

export default async function UpdatesPage() {
  // Dynamic harvesting of published news updates. A transient DB error at
  // build/prerender time must not break the build — degrade to an empty list.
  const liveUpdates = await prisma.newsUpdate
    .findMany({ where: { published: true }, orderBy: { createdAt: "desc" } })
    .catch(() => [] as Awaited<ReturnType<typeof prisma.newsUpdate.findMany>>);

  return (
    <main id="main-content" className="bg-rg-bg min-h-screen relative">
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
            <DisplayHeading as="h1" size="xl" className="text-white m-0 drop-shadow-sm [&_em]:text-rg-accent-light">
              Live updates from our <em>technical core</em>.
            </DisplayHeading>
          </Reveal>
        </div>
      </section>

      {/* Content Section */}
      <SectionShell className="py-24 lg:py-32">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col">
            {liveUpdates.length === 0 && (
              <div className="py-24 text-center">
                <p className="font-mono text-xs tracking-widest uppercase text-rg-ink-mute mb-4">No updates published yet</p>
                <p className="text-rg-ink-soft">Check back soon for project updates and technical insights.</p>
              </div>
            )}
            {liveUpdates.map((item, idx) => (
              <Reveal key={idx} delay={idx * 50} variant="fade">
                <article className="grid grid-cols-1 lg:grid-cols-[140px_1fr] gap-x-12 py-12 border-b border-rg-line last:border-0">
                  {/* Date/Kind Column */}
                  <div className="flex flex-col gap-2 mb-4 lg:mb-0">
                    <span className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">{item.date}</span>
                    <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent font-bold">{item.kind}</span>
                  </div>

                  {/* Title/Excerpt Column */}
                  <div className="flex flex-col gap-4">
                    <DisplayHeading as="h3" size="sm" className="m-0 leading-tight">
                      {item.title}
                    </DisplayHeading>
                    <p className="text-rg-ink-soft leading-relaxed max-w-[65ch]">
                      {item.excerpt}
                    </p>
                  </div>
                </article>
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
