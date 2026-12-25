"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { 
  SectionShell, 
  DisplayHeading, 
  Reveal 
} from "@/components/public";

const serviceEnquiries = [
  { label: "General Enquiries", email: "contactus@raymond-gray.org" },
  { label: "Integrated FM", email: "fm@raymond-gray.org" },
  { label: "Technical Services", email: "technicalservices@raymond-gray.org" },
  { label: "Engineering", email: "engineering@raymond-gray.org" },
  { label: "Workplace Support", email: "workplacesupport@raymond-gray.org" },
  { label: "Hospitality & Housekeeping", email: "hospitalityandhousekeeping@raymond-gray.org" },
  { label: "Client Management", email: "clientmanager@raymond-gray.org" },
  { label: "Remote & Outsourcing", email: "remoteoutsourcing@raymond-gray.org" },
];

const contactSteps = [
  "We acknowledge your enquiry within one working day.",
  "A senior Raymond Gray team member contacts you to understand your requirements.",
  "We schedule a site visit or discovery meeting (for larger scopes).",
  "We prepare and present a tailored proposal with full transparency on scope, team, SLAs, and pricing.",
  "On agreement, we confirm mobilisation dates and begin the structured onboarding process.",
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    serviceType: "General Inquiry",
    message: "",
  });
  const [honeypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const formLoadedAt = useRef(0);

  useEffect(() => {
    formLoadedAt.current = Date.now();
    try {
      const saved = sessionStorage.getItem("rg_contact_form");
      if (saved) {
        // One-time restore on mount; merge over defaults to tolerate schema drift.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFormData((prev) => ({ ...prev, ...JSON.parse(saved) }));
      }
    } catch (e) {
      console.error("Failed to load saved form data", e);
    }
  }, []);

  useEffect(() => {
    sessionStorage.setItem("rg_contact_form", JSON.stringify(formData));
  }, [formData]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus("loading");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, honeypot, formLoadedAt: formLoadedAt.current }),
      });

      if (!response.ok) throw new Error("Request failed");

      setStatus("success");
      setFormData({ name: "", email: "", phone: "", address: "", serviceType: "General Inquiry", message: "" });
      sessionStorage.removeItem("rg_contact_form");
    } catch {
      setStatus("error");
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  return (
    <main id="main-content" className="bg-rg-bg relative">
      {/* Hero Section */}
      <section className="rg-page-hero flex flex-col items-center justify-center text-center" data-screen-label="Contact">
        <div className="rg-hero-media" aria-hidden="true">
          <Reveal variant="img" className="h-full w-full">
            <Image
              src="/images/heros/hero-contact.webp"
              alt="Contact us"
              fill
              sizes="100vw"
              priority
              className="object-cover scale-110 transition-transform duration-1000 ease-out brightness-[0.8] contrast-[1.1]"
            />
          </Reveal>
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-(--rg-pad-x)">
          <Reveal>
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-white/80 block mb-8">Facility Assessments</span>
            <DisplayHeading as="h1" size="xl" className="text-white m-0 drop-shadow-sm [&_em]:text-rg-accent-light">
              Start with an <em>assessment</em>.
            </DisplayHeading>
            <p className="text-white/80 text-xl mt-8 max-w-2xl mx-auto leading-relaxed">
              Tell us about your building, project, or fleet. We will return a tailored proposal covering scope, staffing matrix, and mobilisation plans.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Discovery Hub Section (Split Dark/Light) */}
      <section className="grid grid-cols-1 lg:grid-cols-2">
        {/* Left: The Dark Hub (Contact Info) */}
        {/* Stretch Container (Full grid height, static background) */}
        <div className="bg-rg-invert-bg text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <Image src="/images/sections/about/rg-standard.webp" alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover grayscale" />
          </div>
          
          {/* Sticky Container (Floats within the container depth) */}
          <div className="lg:sticky lg:top-0 lg:h-screen lg:flex lg:flex-col lg:justify-center p-12 lg:p-24 relative z-10">
            <div className="max-w-lg ml-auto lg:mr-0">
              <Reveal>
                <DisplayHeading as="h2" size="md" className="text-white mb-16">Speak to a <em>senior</em> team member.</DisplayHeading>
              </Reveal>

              <div className="flex flex-col gap-12">
                <Reveal delay={200}>
                  <div className="border-l border-rg-invert-line pl-8">
                    <p className="font-mono text-[10px] tracking-widest uppercase text-rg-invert-ink-soft mb-4">Headquarters — Accra</p>
                    <p className="text-xl text-rg-invert-ink leading-relaxed">
                      Raymond Gray Facilities<br />& Engineering<br />
                      Accra, Ghana
                    </p>
                    <div className="mt-8 flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-rg-accent-light animate-pulse" />
                      <span className="font-mono text-[10px] uppercase tracking-widest text-rg-accent-light">Live: 08:00 — 17:00 GMT</span>
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={400}>
                  <div className="border-l border-rg-invert-line pl-8">
                    <p className="font-mono text-[10px] tracking-widest uppercase text-rg-invert-ink-soft mb-4">Direct Lines</p>
                    <div className="flex flex-col gap-4">
                      <a href="mailto:info@raymond-gray.org" className="text-xl text-rg-invert-ink hover:text-rg-accent-light transition-colors">info@raymond-gray.org</a>
                      <a href="tel:+233551010108" className="text-xl text-rg-invert-ink hover:text-rg-accent-light transition-colors">+233 551 010 108</a>
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </div>

        {/* Right: The Discovery Form (Light) */}
        <div className="bg-white p-12 lg:p-24">
          <div className="max-w-lg mx-auto lg:ml-0">
            <Reveal>
              <p className="font-mono text-xs tracking-widest uppercase text-rg-ink-mute mb-12">— Assessment Request</p>
            </Reveal>

            <form className="flex flex-col gap-10" onSubmit={handleSubmit}>
              {status === "success" ? (
                <div className="text-center py-20">
                  <DisplayHeading as="h3" size="md">Application Received.</DisplayHeading>
                  <p className="text-rg-ink-soft mt-4">A senior team member will reach out within 24 hours.</p>
                  <button type="button" className="rg-btn rg-btn-outline mt-10" onClick={() => setStatus("idle")}>New Enquiry</button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="flex flex-col gap-3">
                      <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Full Name *</label>
                      <input name="name" value={formData.name} onChange={handleChange} required className="border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors bg-transparent" />
                    </div>
                    <div className="flex flex-col gap-3">
                      <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Email *</label>
                      <input name="email" type="email" value={formData.email} onChange={handleChange} required className="border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors bg-transparent" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Interested in...</label>
                    <select name="serviceType" value={formData.serviceType} onChange={handleChange} className="border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors appearance-none bg-transparent">
                      <option>Integrated Facility Management</option>
                      <option>Vehicle Services — servicing and repair</option>
                      <option>Vehicle Services — roadside assistance and recovery</option>
                      <option>Vehicle Services — diagnostics</option>
                      <option>Vehicle Services — EV or hybrid insurance assessment</option>
                      <option>Technical Engineering Services</option>
                      <option>Workplace Experience and Support</option>
                      <option>Hospitality and Housekeeping</option>
                      <option>Remote Support Services</option>
                      <option>Residential and Estate Operations</option>
                      <option>Build My Home For Me®</option>
                      <option>Other / General Enquiry</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-3">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Briefly describe your requirements *</label>
                    <textarea name="message" value={formData.message} onChange={handleChange} required className="border-b border-rg-line pb-2 min-h-[100px] focus:border-rg-accent outline-none transition-colors bg-transparent resize-none" />
                  </div>

                  <button type="submit" disabled={status === "loading"} className="rg-btn rg-btn-filled w-fit">
                    {status === "loading" ? "Processing..." : "Schedule Assessment"} <span>→</span>
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Specific Scopes Grid */}
      <SectionShell className="py-24 lg:py-32 border-t border-rg-line">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <DisplayHeading as="h2" size="md" className="mb-16">Direct routes for <em>specific</em> scopes.</DisplayHeading>
          </Reveal>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {serviceEnquiries.map((item, idx) => (
              <Reveal key={idx} delay={idx * 50}>
                <a href={`mailto:${item.email}`} className="group block p-8 border border-rg-line hover:border-rg-accent transition-all duration-300 hover:bg-white">
                  <p className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute mb-4 group-hover:text-rg-accent">{item.label}</p>
                  <p className="text-rg-ink group-hover:text-rg-accent transition-colors font-medium break-all">{item.email}</p>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </SectionShell>

      {/* Next Steps (Refined Mobilisation Path) */}
      <SectionShell className="py-24 lg:py-40 bg-rg-bg-2">
        <div className="max-w-4xl mx-auto text-center mb-24">
          <Reveal>
             <DisplayHeading as="h2" size="lg">The path from first <em>conversation</em> to mobilisation.</DisplayHeading>
          </Reveal>
        </div>

        <div className="max-w-4xl mx-auto">
          {contactSteps.map((step, idx) => (
            <Reveal key={idx} delay={idx * 100} variant="fade">
              <div className="flex gap-10 py-10 border-b border-rg-line last:border-0 items-start group">
                <span className="font-mono text-rg-accent font-bold text-xl leading-none pt-1">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <DisplayHeading as="h4" size="sm" className="m-0 leading-tight text-rg-ink-soft group-hover:text-rg-ink transition-colors duration-300">
                  {step}
                </DisplayHeading>
              </div>
            </Reveal>
          ))}
        </div>
      </SectionShell>
    </main>
  );
}
