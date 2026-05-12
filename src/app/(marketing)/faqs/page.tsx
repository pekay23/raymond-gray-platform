"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  SectionShell, 
  DisplayHeading, 
  Reveal,
  MotionTabs
} from "@/components/public";

const faqData = [
  {
    category: "General",
    questions: [
      ["What does Raymond Gray do?", "We provide integrated facility management, building maintenance, building services engineering, construction finishing, real-estate support, and vehicle servicing across homes and workplaces."],
      ["Where do you operate?", "We currently serve Accra and nearby areas. For jobs outside our operational area, we confirm availability and any additional travel charges before you book."],
      ["What are your working hours?", "Standard hours are Monday-Friday, 8am to 5pm, and Saturdays, 9am to 3pm. Emergency call-outs are subject to technician availability."],
    ],
  },
  {
    category: "Booking",
    questions: [
      ["How do I request repairs or servicing?", "Start from the services section and choose the route that matches the work. Repair requests and planned servicing each have their own workflow."],
      ["How far in advance must I book standard servicing?", "Please book at least three clear days in advance. Sundays are unavailable for bookings."],
      ["What information do you require?", "For servicing, provide a clear photo of the equipment, make and model if available, and the last service date. For repairs, add the fault description and any symptoms."],
    ],
  },
  {
    category: "Pricing",
    questions: [
      ["How is pricing shown?", "We display transparent pricing before confirmation. Where a site inspection is needed, we share a quote for approval first."],
      ["What payment methods do you accept?", "We accept major cards, mobile money, and bank transfer. Invoices and receipts are available in the client dashboard."],
      ["Do you charge a call-out fee?", "A standard call-out may apply and will be shown before booking. Additional time and parts are agreed before work proceeds."],
    ],
  },
  {
    category: "Safety",
    questions: [
      ["Do you offer a workmanship guarantee?", "Yes. Covered repair and maintenance work includes a clear workmanship guarantee. If a covered issue recurs within the guarantee period, we return to make it right."],
      ["Are your technicians insured and vetted?", "Technicians are trained for safety and speciality validation annually. They are covered under our operating policies when working on Raymond Gray jobs."],
      ["How do you manage safety and compliance?", "We operate strict SOPs, lock-out/tag-out procedures, incident reporting, and corrective-action processes."],
    ],
  },
  {
    category: "Support",
    questions: [
      ["How do you handle my data?", "We use your data to deliver requested services, verify bookings, and improve quality. We do not sell personal data."],
      ["How can I get help?", "Use the contact form or your account message centre. For urgent issues with an active booking, reply to your job confirmation message."],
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
            <div className="absolute inset-0 bg-linear-to-b from-black/30 via-black/50 to-[#0a0a0a]" />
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
                      relative px-6 py-3 rounded-full font-mono text-[11px] uppercase tracking-[0.15em] font-medium transition-all duration-300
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
