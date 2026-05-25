"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  SectionShell,
  DisplayHeading,
  Reveal
} from "@/components/public";

const faqData = [
  {
    category: "General",
    questions: [
      ["What does Raymond Gray do?", "We deliver integrated facility management â€” technical services, workplace support, and hospitality & housekeeping â€” alongside EV & automotive services and specialist & bespoke work, including construction finishing, BUILD MY HOME FOR MEÂ®, and residential facility management."],
      ["Where do you operate?", "We operate in Ghana, bringing UK-standard discipline together with deep local expertise."],
      ["What makes Raymond Gray different?", "We operate your property as one integrated system â€” one partner, one contract, one SLA â€” applying the same UK-trained discipline across every service, and standing behind the work with a 60-day workmanship guarantee."],
    ],
  },
  {
    category: "Engagement",
    questions: [
      ["How do we get started?", "Every engagement begins with a short on-site assessment. We confirm your assets, areas, operating hours, and service volumes, then return a tailored proposal covering scope, staffing matrix, SLAs, mobilisation, and commercials."],
      ["Do you offer standard packages?", "No. Pricing is tailored to your building and never templated â€” every proposal is built around what you actually need."],
      ["How quickly will you respond to an enquiry?", "We acknowledge every enquiry within one working day, after which a senior team member contacts you to understand your requirements."],
    ],
  },
  {
    category: "Quality & Safety",
    questions: [
      ["Do you offer a workmanship guarantee?", "Yes. Every repair and maintenance job carries a 60-day workmanship guarantee â€” we stand behind the quality of our work."],
      ["How do you manage quality?", "Through a Quality Management System: quality objectives are reviewed across all service areas, and effectiveness is monitored through planned audits and management reviews."],
      ["How do you approach safety?", "Safety first â€” a zero-accident culture and compliance-led operations at every site, supported by risk assessments, staff training, and incident reporting."],
    ],
  },
  {
    category: "Fleet & EV",
    questions: [
      ["Can you manage a mixed ICE and EV fleet?", "Yes. One team manages your entire fleet regardless of fuel type â€” on the same engineering discipline and preventive-maintenance infrastructure that runs our clients' building systems."],
      ["Do I have to buy a particular brand of EV?", "No. Our EV sales advice is independent â€” we're not tied to any manufacturer or dealer, so we recommend the right vehicle for your real usage and total cost of ownership."],
    ],
  },
  {
    category: "Build My Home",
    questions: [
      ["How does payment work on BUILD MY HOME FOR MEÂ®?", "Every phase is fully costed before it begins and paid 100% in advance before work commences. No phase begins without a close-out inspection and sign-off on the previous one."],
      ["Can I pause between phases?", "Yes. You may pause between phases without committing to future phases. Site security remains payable and continuous during any pause."],
      ["Is there support after handover?", "Yes. BUILD MY HOME FOR MEÂ® includes 180 days of free repairs and call-outs after handover, covering workmanship defects."],
    ],
  },
];

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState(faqData[0].category);
  const contentRef = useRef<HTMLDivElement>(null);

  const active = faqData.find((category) => category.category === activeCategory) ?? faqData[0];

  return (
    <main className="rg-public relative">
      <section className="rg-page-hero" data-screen-label="FAQs">
        <div className="rg-hero-media" aria-hidden="true">
          <Reveal variant="img" className="h-full w-full">
            <Image src="/images/heros/hero-faqs.webp" alt="" fill priority sizes="100vw" className="object-cover opacity-35 saturate-[0.85]" />
            <div className="absolute inset-0 bg-linear-to-b from-black/30 via-black/50 to-rg-invert-bg" />
          </Reveal>
        </div>
        <Reveal variant="line" delay={300}>
          <DisplayHeading as="h1" size="xl">
            Frequently asked <em>questions</em>.
          </DisplayHeading>
        </Reveal>
        <div className="rg-page-hero-bottom">
          <Reveal delay={500}>
            <p className="rg-lede">Everything you need to know about Raymond Gray services, booking, pricing, safety, and support.</p>
          </Reveal>
        </div>
      </section>

      <SectionShell className="py-(--rg-section-y)!" data-screen-label="Questions">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <div className="mb-16">
              <DisplayHeading as="h2" size="lg" className="m-0">Choose a topic &amp; expand the <em>detail</em>.</DisplayHeading>
            </div>
          </Reveal>

          {/* Bulletproof Pill Navigation */}
          <Reveal delay={200}>
            <div className="mb-16 flex flex-wrap gap-2 items-center justify-start border border-rg-line-soft rounded-full p-1 bg-rg-bg-2 w-max max-w-full overflow-x-auto no-scrollbar">
              {faqData.map((c) => {
                const isActive = c.category === activeCategory;
                return (
                  <button
                    key={c.category}
                    type="button"
                    onClick={() => setActiveCategory(c.category)}
                    className={`
                      relative px-3 py-1.5 sm:px-6 sm:py-3 rounded-full font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.15em] font-medium transition-all duration-300
                      ${isActive 
                        ? "bg-white text-rg-ink shadow-sm border border-rg-line" 
                        : "text-rg-ink-soft hover:text-rg-ink hover:bg-black/5"}
                    `}
                  >
                    {c.category}
                  </button>
                );
              })}
            </div>
          </Reveal>

          {/* FAQ List Content with zero wasted buffer */}
          <div ref={contentRef} className="relative">
            <Reveal key={activeCategory} variant="fade">
              <div className="flex flex-col border-t-2 border-rg-ink/10">
                {active.questions.map(([question, answer]) => (
                  <FAQItem key={question} question={question} answer={answer} />
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </SectionShell>
    </main>
  );
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-rg-line last:border-0">
      <button 
        type="button" 
        className="w-full py-8 flex justify-between items-center text-left group" 
        onClick={() => setIsOpen(!isOpen)} 
        aria-expanded={isOpen}
      >
        <DisplayHeading as="h3" size="sm" className="m-0 group-hover:text-rg-accent transition-colors">
          {question}
        </DisplayHeading>
        <motion.span 
          animate={{ rotate: isOpen ? 45 : 0 }}
          className="text-rg-ink-mute text-2xl font-light"
        >
          +
        </motion.span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pb-8 pr-12">
              <p className="text-rg-ink-soft text-lg leading-relaxed">{answer}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


