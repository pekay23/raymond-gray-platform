import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  SectionShell,
  DisplayHeading,
  Reveal,
  FinalCtaSection
} from "@/components/public";

export const metadata: Metadata = {
  title: "Construction & Finishing | Raymond Gray",
  description: "Specialist construction finishing, interior decor, the BUILD MY HOME FOR ME phased homebuilding product, and residential facility management services.",
};

export default function ConstructionPage() {
  return (
    <main className="rg-public relative">
      {/* Editorial Hero */}
      <section className="rg-page-hero" >
        <div className="rg-hero-media" aria-hidden="true">
          <Image 
            src="/images/heros/hero-specialist.webp" 
            alt="Construction Finishing & Specialist Projects" 
            fill 
            priority 
            sizes="100vw"
            className="object-cover opacity-60" 
          />
          {/* Force a heavy dark gradient overlay to absolutely guarantee readability */}
          <div className="absolute inset-0 bg-linear-to-b from-black/40 via-black/50 to-black/70" />
        </div>
        <div className="relative z-10">
          <Reveal variant="line" delay={300}>
            <DisplayHeading as="h1" size="xl" className="text-white! font-light tracking-tight">
              For the briefs<br />
              that <em>don&rsquo;t fit</em><br />
              a category.
            </DisplayHeading>
          </Reveal>
          <div className="rg-page-hero-bottom grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 items-end mt-12">
            <Reveal delay={500}>
              <p className="rg-lede text-white/90! text-shadow-sm">
                When the brief demands more than a standard service model — for private clients, 
                high-net-worth individuals, and projects that require personal accountability 
                from start to finish.
              </p>
            </Reveal>
            <Reveal delay={600} className="flex justify-start lg:justify-end gap-4">
              {/* Removed rg-btn-filled to prevent conflicting !important text colors. Using raw utility override. */}
              <Link 
                href="/discovery" 
                className="rg-btn border-white bg-white! text-[#1a1a1a]! hover:bg-[#e5e5e5]! transition-colors font-medium"
              >
                <span>Private Consultation</span><span>→</span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Intro Narrative */}
      <SectionShell className="pt-32 pb-24" data-screen-label="Philosophy">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <span className="font-mono text-[16px] tracking-widest uppercase text-rg-accent block mb-8">— Specialist &amp; Bespoke</span>
            <p className="text-rg-ink text-2xl lg:text-3xl font-light leading-relaxed m-0 italic font-serif">
              Raymond Gray&rsquo;s Specialist &amp; Bespoke offering extends beyond our IFM 
              framework to serve private clients and tailored project requirements. 
              Three services sit here: Construction Finishing &amp; Interior Décor, 
              our trademarked BUILD MY HOME FOR ME® phased homebuilding product, 
              and Residential Facility Management for estates and apartment owners.
            </p>
          </Reveal>
        </div>
      </SectionShell>

      {/* Track I: Construction Finishing, Furnishing & Interior Décor */}
      <SectionShell className="pt-24 pb-0! border-t border-rg-line" data-screen-label="Finishing">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="mb-20">
              <DisplayHeading as="h2" size="lg" className="m-0 text-rg-ink">Construction Finishing, <br /><em>Furnishing</em> &amp; Interior Décor.</DisplayHeading>
              <p className="text-rg-ink-soft text-lg lg:text-xl mt-8 max-w-4xl leading-relaxed">
                The difference is in the detail. Bringing engineering-grade discipline to interiors, 
                Raymond Gray transforms building shells into polished, functional, and beautiful 
                work and living environments. Every step matters: paint lines, flooring, lighting, 
                joinery, furnishing — all executed to exacting standards, managed as a complete project from concept to handover.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-16 lg:gap-32 items-start border-t border-rg-line-soft pt-12 lg:pt-20">
            <Reveal delay={200} variant="fade" className="lg:sticky lg:top-24 flex flex-col gap-0 lg:gap-8 pb-0 lg:pb-20">
              {/* Image 1 */}
              <div className="aspect-4/5 relative overflow-hidden shadow-sm border border-rg-line bg-rg-ink/5">
                <Image 
                  src="/images/sections/construction/bespoke.webp" 
                  alt="Finishing Standards" 
                  fill 
                  className="object-cover" 
                  sizes="(max-width: 768px) 100vw, 40vw"
                />
              </div>
              {/* Image 2 */}
              <Reveal delay={300} variant="fade">
                <div className="aspect-4/5 relative overflow-hidden shadow-sm border border-rg-line bg-rg-ink/5 hidden lg:block">
                  <Image 
                    src="/images/sections/construction/finishing-details-2.webp" 
                    alt="Specialist Craftsmanship Details" 
                    fill 
                    className="object-cover" 
                    sizes="40vw"
                  />
                </div>
              </Reveal>
              {/* Image 3 */}
              <Reveal delay={400} variant="fade">
                <div className="aspect-4/5 relative overflow-hidden shadow-sm border border-rg-line bg-rg-ink/5 hidden lg:block">
                  <Image 
                    src="/images/sections/construction/finishing-details-3.webp" 
                    alt="Bespoke Furnishing Details" 
                    fill 
                    className="object-cover" 
                    sizes="40vw"
                  />
                </div>
              </Reveal>
            </Reveal>

            <div className="flex flex-col gap-0">
              {[
                { 
                  t: "Interior Design & Space Planning", 
                  p: "We work with you to create a cohesive design plan that optimises flow, functionality, and style — ensuring the space works as beautifully as it looks.",
                  items: ["Private and corporate interior design", "Space planning and optimisation", "Material and finishes selection with client approval", "3D visualisation and renderings before commitment"]
                },
                { 
                  t: "Specialist Finishing Works", 
                  p: "Precision meets the eye. Our specialist teams execute flawless installations that stand the test of time and scrutiny.",
                  items: [
                    "Flooring — luxury vinyl tile (LVT), carpeting, hardwood, laminate, and tiling",
                    "Wall finishes — expert painting, decorative wallpapers, and feature walls",
                    "Ceilings — suspended ceilings, acoustic solutions, and decorative features",
                    "Joinery & millwork — custom fixtures, cabinetry, office furniture, and reception desks"
                  ]
                },
                { 
                  t: "Furnishing, Fixtures & Styling", 
                  p: "We source, custom-build, and install the elements that complete the space — furniture, lighting, bathroom fittings, and finishing touches that elevate the interior experience.",
                  items: ["Furniture sourcing, bespoke manufacture, and installation", "Lighting fixture specification and installation", "Bathroom and sanitary ware installation", "Artwork, accessory, and styling coordination"]
                }
              ].map((section, idx) => (
                <Reveal key={section.t} delay={idx * 150} variant="fade">
                  <div className="flex flex-col gap-8 py-16 first:pt-0 border-b border-rg-line last:border-0">
                    <span className="font-mono text-rg-accent text-lg">0{idx + 1}</span>
                    <DisplayHeading as="h3" size="md" className="m-0 italic font-serif text-rg-ink">{section.t}</DisplayHeading>
                    <p className="text-rg-ink-soft text-lg leading-relaxed m-0">{section.p}</p>
                    <ul className="flex flex-col gap-4 list-none p-0 m-0">
                      {section.items.map(item => (
                        <li key={item} className="relative pl-8 py-2 text-rg-ink-soft text-base border-b border-rg-line-soft last:border-0 before:content-[''] before:absolute before:left-0 before:top-[1.2em] before:w-4 before:h-px before:bg-rg-accent">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* The Finishing Standard Slab */}
          <Reveal delay={400}>
            {/* Swapped questionable token for absolute guaranteed high-contrast background */}
            <div className="mt-24 p-12 lg:p-20 bg-rg-invert-bg text-white! border border-rg-invert-line">
              <div className="max-w-4xl">
                <span className="font-mono text-[12px] uppercase tracking-[0.4em] text-rg-accent-light block mb-12 font-bold">The Raymond Gray Finishing Standard</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-20">
                  {[
                    { t: "Meticulous Craftsmanship", p: "Our finishers are trained specialists. Razor-sharp paint lines, perfectly aligned wallpaper seams, and impeccably laid flooring — every detail is a deliberate act of skill, not luck." },
                    { t: "Project Management Discipline", p: "Even the most aesthetic-driven project runs on our core methodology: clear timelines, rigorous quality checks at each stage, and clean, safe worksites. The finish looks effortless because the process behind it is not." },
                    { t: "Cohesive Integration", p: "Our finishing team works hand-in-glove with our engineers. Lighting, HVAC vents, and data points are integrated into the final design — never added as an afterthought." }
                  ].map(item => (
                    <div key={item.t} className="flex flex-col gap-6">
                      <span className="text-xl font-serif italic text-white! leading-tight">{item.t}</span>
                      <p className="text-sm text-white/80 leading-relaxed m-0">{item.p}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </SectionShell>

      {/* Flagship: BUILD MY HOME FOR ME® */}
      {/* Increased base padding to give massive headers breathing room */}
      <section className="bg-rg-invert-bg text-white pt-32 lg:pt-40! pb-40 px-(--rg-pad-x) overflow-hidden relative" data-screen-label="BUILD MY HOME FOR ME">
        {/* Constrained Background Stack prevents image upscaling stretching on large content pages */}
        <div className="absolute top-0 left-0 w-full h-[90vh] lg:h-[120vh] min-h-[700px] z-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 opacity-60">
             <Image 
               src="/images/sections/construction/bmhfm.webp" 
               alt="" 
               fill 
               className="object-cover" 
               sizes="100vw"
               priority
             />
          </div>
          {/* Transition gradient guarantees absolute fade to solid at the bottom edge to merge seamlessly with pure bg */}
          <div className="absolute inset-0 bg-linear-to-b from-[#0a0f14]/30 via-[#0a0f14]/70 to-[#0a0f14]" />
        </div>

        <div className="max-w-6xl mx-auto relative z-10 text-white!">
          <Reveal>
            <div className="flex justify-between items-baseline mb-24 flex-wrap gap-4">
              <span className="font-mono text-rg-accent-light text-[12px] uppercase tracking-widest border-l border-rg-accent-light pl-4">The Flagship Product</span>
              <span className="font-mono text-white/50 text-[10px] uppercase tracking-widest">— By Invitation Only</span>
            </div>
            
            <h2 className="font-serif italic font-light text-[clamp(48px,9vw,120px)] leading-[0.85] tracking-tight text-white! mb-24">
              <span className="text-rg-accent-light not-italic">Build</span><br />
              <span className="text-rg-accent-light not-italic">My Home</span><br />
              <span>For Me<sup className="font-mono not-italic text-4xl text-rg-accent-light ml-4 uppercase tracking-[0.2em] relative -top-12">®</sup></span>
            </h2>
            
            <div className="max-w-3xl mb-40">
              <div className="flex flex-col gap-12">
                {/* Softened scale slightly to yield hierarchy to main heading */}
                <div className="flex flex-col gap-8 max-w-3xl">
                  <p className="font-serif italic font-light text-[clamp(22px,2.8vw,38px)] leading-tight text-white/90 m-0">
                    BUILD MY HOME FOR ME is Raymond Gray&rsquo;s phased, end-to-end homebuilding delivery product — and a service unlike anything else available in Ghana.
                  </p>
                  <p className="text-white/80 text-lg leading-relaxed max-w-2xl m-0">
                    We plan, budget, procure, build, and coordinate every specialist so you always know the cost, timeline, and deliverables for each stage. You get transparent reporting, milestone sign-offs, and quality inspections at every phase. One point of accountability. One team. A stress-free build.
                  </p>
                </div>
                <div className="p-12 border border-white/15 bg-white/5 backdrop-blur-sm">
                  <span className="font-mono text-rg-accent-light text-[11px] uppercase tracking-[0.3em] block mb-6 font-bold">The Core Promise</span>
                  <p className="text-white/90 text-xl leading-relaxed m-0 font-light">
                    Raymond Gray provides a single point of accountability from Planning &amp; Pre-Construction 
                    through Close-Out &amp; Handover. Every phase is fully costed and paid before work commences, 
                    ending with a formal close-out inspection and sign-off.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* 5 Phases Scroll */}
          <div className="flex flex-col gap-px bg-white/10 border border-white/10 mb-32">
            {[
              { 
                n: "1", t: "Planning & Pre-Construction", 
                s: "Everything before a single shovel breaks ground. We develop your brief, conduct feasibility, lead concept and full design development, and manage planning and permitting submissions. We set up the site, establish temporary services, and prepare a Phase 2-ready construction package.",
                g: "Approved design, permitting plan, mobilisation sign-off, and Notice to Proceed." 
              },
              { 
                n: "2", t: "Groundworks & Foundations", 
                s: "The invisible work that determines everything. Setting-out, excavation, foundations, substructure, ground slab, and underground services. We carry out mandatory foundation inspections at critical stages before any concrete is poured.",
                g: "Foundation inspection sign-off with photographic and structural record before proceeding above ground." 
              },
              { 
                n: "3", t: "Superstructure to Roof", 
                s: "Your building takes its shape. Frame and walls, upper floors, roof structure, external openings, and full waterproofing to achieve a weather-tight, structurally complete shell.",
                g: "Structural and roof/waterproofing sign-off — the building is sealed against the elements and ready for internal works." 
              },
              { 
                n: "4", t: "First Fix to Finishes", 
                s: "The build moves inside. MEP and ELV rough-in (electrical, plumbing, data, smart home conduits), plastering, screeds, ceiling structures, tiling preparation, joinery first fix, and external render as applicable.",
                g: "First-fix inspections and wet-area waterproofing sign-offs before walls are closed." 
              },
              { 
                n: "5", t: "Close-Out & Handover", 
                s: "The build becomes your home. Second fix, final finishes, commissioning of all systems, snagging and full rectification, deep clean, and complete documentation. You receive a handover pack containing warranties, manuals, commissioning records, and as-built information.",
                g: "Practical completion and client handover sign-off — followed by 180 days of free call-outs." 
              }
            ].map(phase => (
              <Reveal key={phase.n} variant="fade">
                {/* Compact row sizing */}
                <div className="bg-rg-invert-bg-2 py-10 px-8 grid grid-cols-1 lg:grid-cols-[0.5fr_1fr_2.5fr] gap-8 lg:gap-14 group hover:bg-white/5 transition-all border-b border-rg-invert-line last:border-b-0">
                  <span className="font-mono text-rg-accent-light text-3xl font-light opacity-80">0{phase.n}</span>
                  <div className="flex flex-col gap-3 justify-center">
                    <DisplayHeading as="h4" size="sm" className="text-white! m-0 italic font-serif leading-snug">{phase.t}</DisplayHeading>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    <div className="flex flex-col gap-3">
                      <span className="font-mono text-[9px] text-white/50 uppercase tracking-[0.4em] font-bold">Scope</span>
                      <p className="text-[13px] text-white/80 leading-relaxed m-0">{phase.s}</p>
                    </div>
                    <div className="flex flex-col gap-3">
                      <span className="font-mono text-[9px] text-rg-accent uppercase tracking-[0.4em] font-bold">Close-Out Gate</span>
                      <p className="text-[13px] text-white italic font-serif leading-relaxed m-0 border-l border-rg-accent/30 pl-4">{phase.g}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Phase Options Component (Sync from docs) */}
          <Reveal delay={100}>
            <div className="mb-32 grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-16 lg:gap-32 items-start">
              <div>
                <DisplayHeading as="h3" size="sm" className="text-white! m-0 italic font-serif mb-6">Phase Options — <br />Built Around Affordability</DisplayHeading>
                <p className="text-white/70 text-sm leading-relaxed">
                  Raymond Gray first develops the full project cost estimate, then breaks the works into phase packages so you can select an affordable phase size. The same rigour and quality applies at every phase count.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[
                  {
                    t: "5-Phase Option",
                    c: ["Ideal for most residential builds", "Larger phase packages with clear milestones", "Each phase is a complete delivery unit", "Fewer payment events — simpler to manage", "All phases include full project management and QA/QC"]
                  },
                  {
                    t: "8 or 12-Phase Option",
                    c: ["Each phase is a smaller financial commitment", "More frequent milestone sign-offs and progress reviews", "Greater client involvement at each stage", "Suited to clients managing budget in smaller tranches", "Same quality governance and team structure throughout"]
                  }
                ].map((opt) => (
                  <div key={opt.t} className="bg-white/5 border border-white/10 p-8 flex flex-col gap-6">
                    <span className="font-serif italic text-white! text-xl border-b border-white/10 pb-4">{opt.t}</span>
                    <ul className="flex flex-col gap-3 list-none p-0 m-0">
                      {opt.c.map(item => (
                        <li key={item} className="text-white/80 text-xs flex gap-3 items-start">
                          <span className="w-1 h-1 rounded-full bg-rg-accent mt-1.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Policies & Team Split */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-16 lg:gap-32">
            <Reveal delay={200}>
              <div className="flex flex-col gap-10">
                <DisplayHeading as="h3" size="xs" className="text-white! m-0 uppercase tracking-[0.3em] border-l-2 border-rg-accent pl-6 font-bold">Operating Policies</DisplayHeading>
                <div className="flex flex-col divide-y divide-white/10 bg-white/5 p-6 rounded-sm border border-white/5">
                  {[
                    "Each phase fully costed and paid 100% in advance",
                    "No next phase begins without close-out sign-off",
                    "All scope changes documented and approved",
                    "Site security remains payable and continuous, even during pauses between phases",
                    "Clients may pause without future commitment",
                    "Weekly progress updates: Photos, Costs, Risks"
                  ].map(policy => (
                    <div key={policy} className="py-4 flex gap-6 items-center group">
                      <span className="text-rg-accent font-mono text-[10px] font-bold">[!]</span>
                      <span className="text-xs font-mono text-white/80 group-hover:text-white transition-colors">{policy}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={400}>
              <div className="flex flex-col gap-10">
                <DisplayHeading as="h3" size="xs" className="text-white! m-0 uppercase tracking-[0.3em] border-l-2 border-white/20 pl-6 font-bold">Your Project Team</DisplayHeading>
                <p className="text-white/70 text-sm leading-relaxed m-0 max-w-2xl italic">
                  Every project is staffed with a named, accountable delivery team providing full 
                  technical supervision and quality governance from start to finish.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
                  {[
                    "Project Director", "Project Manager", "Quantity Surveyor", 
                    "Site Engineer", "QA/QC Inspector", "Procurement Lead", 
                    "HSE Officer", "Document Controller", "Architect"
                  ].map(role => (
                    <div key={role} className="flex flex-col gap-2 p-4 bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                      <span className="text-[10px] font-mono text-rg-accent uppercase tracking-widest font-bold">Role</span>
                      <span className="text-xs text-white font-bold uppercase tracking-widest">{role}</span>
                    </div>
                  ))}
                </div>
                
                {/* Design Policy (Sync from docs) */}
                <div className="mt-8 p-6 bg-white/5 border border-rg-accent/30 backdrop-blur-sm">
                  <span className="font-mono text-rg-accent text-[10px] uppercase tracking-widest font-bold block mb-2">Design Included</span>
                  <p className="text-xs text-white/90 leading-relaxed m-0">
                    Design is delivered by an Architect/Design Lead retained by Raymond Gray as part of our internal delivery capability. Smart home, ELV systems, and project media content are delivered by an approved technology partner — coordinated and managed by RG at no additional procurement effort from you.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* 180-Day Support & Add-ons Section */}
          <Reveal delay={500}>
            <div className="mt-32 grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-20 lg:gap-32 border-t border-white/10 pt-20">
              <div className="flex flex-col gap-8">
                <DisplayHeading as="h3" size="xs" className="text-white! m-0 uppercase tracking-[0.3em] border-l-2 border-rg-accent pl-6 font-bold">180-Day Support</DisplayHeading>
                <p className="text-white/80 text-[15px] leading-relaxed m-0 italic font-light max-w-md bg-white/5 p-8 border border-white/5">
                  As a perk exclusive to BUILD MY HOME FOR ME® clients, Raymond Gray provides free repairs and call-outs for 180 days (6 months) after project handover. This covers workmanship defects and is subject to exclusions for misuse, accidental damage, third-party alterations, and non-workmanship manufacturer defects.
                </p>
              </div>
              <div className="flex flex-col gap-8">
                <DisplayHeading as="h3" size="xs" className="text-white! m-0 uppercase tracking-[0.3em] border-l-2 border-white/20 pl-6 font-bold">Optional Add-Ons</DisplayHeading>
                <p className="text-white/50 text-xs italic m-0 uppercase tracking-widest">Available Client Extensions:</p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 list-none p-0 m-0">
                  {[
                    "Move-in assistance and home setup support",
                    "Preventive maintenance plans and ongoing services",
                    "On-demand building support and call-out packages",
                    "EV charging installation and vehicle servicing",
                    "Interior finishing, furnishing, and styling"
                  ].map(item => (
                    <li key={item} className="text-[13px] text-white/90 flex gap-4 items-start group">
                      <span className="text-rg-accent font-mono font-bold text-lg leading-none group-hover:translate-x-1 transition-transform">→</span>
                      <span className="pt-0.5">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Track II: Residential Facility Management */}
      <SectionShell className="py-32" data-screen-label="Residential Care">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="mb-20">
              <DisplayHeading as="h2" size="lg" className="m-0 text-rg-ink">Residential Facility <br /><em>Management</em>.</DisplayHeading>
              <div className="flex flex-col gap-6 mt-8 max-w-4xl text-rg-ink-soft text-lg lg:text-xl leading-relaxed">
                <p className="m-0">
                  Raymond Gray provides professional facility management for residential developments, gated estates, apartment complexes, and private homes. We apply the same UK-trained discipline, documentation standards, and quality governance we use for corporate clients to the residential environment — because your home deserves the same standard as any corporate HQ.
                </p>
                <p className="m-0">
                  For residents, this means a building that is consistently clean, well-maintained, and professionally managed. For estate committees and property owners, it means a reliable partner with clear reporting, proactive maintenance, and one number to call.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="mb-8!">
            <Reveal delay={100}>
              <DisplayHeading as="h3" size="sm" className="m-0 uppercase tracking-[0.3em] text-rg-ink">What We Cover</DisplayHeading>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-16 lg:gap-32 items-start border-t border-rg-line-soft pt-12 lg:pt-16!">
            <div className="flex flex-col gap-20">
              {[
                { 
                  t: "Building & Shared Systems", 
                  p: "PPM for all shared building systems — ensuring reliability for lifts, power, and water infrastructure.",
                  items: [
                    "PPM for all shared building systems — lifts, generator, pumps, fire detection",
                    "Responsive maintenance for common areas — lobbies, corridors, stairwells, car parks",
                    "Plumbing, electrical, and water systems",
                    "Generator, borehole, and utility management",
                    "Security systems and access control"
                  ]
                },
                { 
                  t: "Cleaning & Resident Services", 
                  p: "Daily cleaning and resident support handled to our uncompromising corporate standards.",
                  items: [
                    "Daily cleaning of lobbies, lifts, corridors, and stairwells",
                    "Washroom hygiene and consumables management",
                    "Waste management and recycling coordination",
                    "Staffed concierge and parcel management",
                    "Resident request handling and fault reporting"
                  ]
                }
              ].map((section, idx) => (
                <Reveal key={section.t} delay={idx * 150} variant="fade">
                  <div className="flex flex-col gap-8">
                    <DisplayHeading as="h3" size="md" className="m-0 italic font-serif text-rg-ink">{section.t}</DisplayHeading>
                    <p className="text-rg-ink-soft text-lg leading-relaxed m-0">{section.p}</p>
                    <ul className="flex flex-col gap-4 list-none p-0 m-0">
                      {section.items.map(item => (
                        <li key={item} className="relative pl-8 py-2 text-rg-ink-soft text-base border-b border-rg-line-soft last:border-0 before:content-[''] before:absolute before:left-0 before:top-[1.2em] before:w-4 before:h-px before:bg-rg-accent">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={200} variant="fade" className="lg:sticky lg:top-32">
              <div className="flex flex-col gap-10">
                <div className="aspect-square relative overflow-hidden shadow-sm border border-rg-line">
                  <Image 
                    src="/images/sections/construction/residential-fm.webp" 
                    alt="Residential Management" 
                    fill 
                    className="object-cover" 
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 45vw, 40vw"
                  />
                </div>
                <div className="p-10 bg-rg-ink/2 border border-rg-line text-center">
                  <p className="text-rg-ink font-serif italic text-2xl leading-tight m-0">
                    &ldquo;We understand that for residents, this is not just a building — it is their home. 
                    The standard we apply reflects that.&rdquo;
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </SectionShell>



      <FinalCtaSection 
        title={<>Discuss Your <em>Bespoke</em> Project Brief.</>}
        label="— Schedule a Private Introduction"
        secondaryBtn={{
          label: "Email Projects Team",
          href: "mailto:projects@raymond-gray.org"
        }}
      />
    </main>
  );
}
