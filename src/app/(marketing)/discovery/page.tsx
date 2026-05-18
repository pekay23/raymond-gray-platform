"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { 
  DisplayHeading, 
  Reveal 
} from "@/components/public";

export default function DiscoveryPage() {
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    org: "",
    sector: "",
    email: "",
    phone: "",
    location: "",
    prop_type: "",
    area: "",
    headcount: "",
    brief: "",
    target_date: "",
    urgency: "",
  });
  const [services, setServices] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [refId, setRefId] = useState("");
  const formLoadedAt = useRef(0);

  useEffect(() => {
    formLoadedAt.current = Date.now();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCheck = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    if (checked) {
      setServices([...services, value]);
    } else {
      setServices(services.filter((s) => s !== value));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    try {
      const response = await fetch("/api/public-discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          services,
          formLoadedAt: formLoadedAt.current,
        }),
      });

      if (!response.ok) throw new Error("Failed to transmit inquiry cluster.");

      const result = await response.json();
      
      setRefId(result.data.ref || `RG-PM-${Math.floor(Math.random() * 10000)}`);
      setStatus("success");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error("Submission fault:", error);
      setStatus("error");
    }
  };

  const processSteps = [
    "Submission acknowledged within minutes by email.",
    "Senior contact introduced within 2 business days.",
    "Site visit and scoping conversation scheduled.",
    "Tailored proposal & commercial structure delivered.",
    "Mobilisation plan confirmed and operations begin.",
  ];

  if (status === "success") {
    return (
      <section className="rg-discovery-head bg-rg-ink-mute text-white px-(--rg-pad-x) py-24 flex flex-col items-center text-center min-h-screen">
        <Reveal>
          <div className="text-center max-w-2xl">
            <div className="w-20 h-20 bg-rg-success/10 rounded-full flex items-center justify-center mx-auto mb-10">
              <span className="text-rg-success text-3xl font-bold">✓</span>
            </div>

            <DisplayHeading as="h1" size="xl" className="mt-6 mb-8 italic-font font-light italic">
              Thank you. <em>We&rsquo;ll be in touch.</em>
            </DisplayHeading>
            <p className="text-xl text-white/80 leading-relaxed mb-10">
              A senior team member will respond within two business days with next steps,
              a proposed site visit window, and the team you&rsquo;ll be working with.
            </p>
            <div className="bg-white/10 p-6 border border-white/20 inline-block">
              <p className="font-mono text-sm tracking-widest text-white/70">
                Reference — <strong className="text-white font-medium">{refId}</strong>
              </p>
            </div>
            <div className="mt-12">
              <button onClick={() => setStatus("idle")} className="rg-btn border border-white text-white hover:bg-white/10">
                Submit another inquiry
              </button>
            </div>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <main className="rg-public relative min-h-screen grid grid-cols-1 lg:grid-cols-[1fr_1.4fr]">
      {/* Left Column Stretch Wrapper (carries background/image and covers full grid height) */}
      <section className="relative bg-rg-invert-bg text-rg-invert-ink border-r border-white/5" data-screen-label="Pre-Mobilisation">
        {/* Background image stays fixed relative to container top, or scrolls naturally but covers whole height */}
        <div className="absolute inset-0 z-0 opacity-20 overflow-hidden" aria-hidden="true">
          <Image 
            src="/images/heros/hero-discovery.webp" 
            alt="" 
            fill 
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover"
            priority
          />
        </div>
        
        {/* Inner Sticky Contents - this element will FLOAT down the screen as user scrolls form */}
        <div className="relative z-10 lg:sticky lg:top-0 lg:h-screen py-(--rg-section-y) px-(--rg-pad-x) flex flex-col justify-between overflow-y-auto no-scrollbar">
          <div>
            <Reveal>
              <DisplayHeading as="h1" size="lg" className="mt-8 text-white leading-[0.96] tracking-tight">
                A <em>structured</em> way to begin a conversation.
              </DisplayHeading>
              <p className="text-white/70 text-lg mt-8 max-w-[38ch]">
                Tell us about the property, the brief, and the timeline. A senior
                team member will respond within two business days with next steps.
              </p>
            </Reveal>

            <Reveal delay={300}>
              <div className="mt-16 border-t border-white/15">
                <p className="font-mono text-[10px] tracking-widest uppercase text-white/50 py-6">
                  <span className="text-rg-accent mr-2">→</span>What happens next
                </p>
                <div className="flex flex-col gap-0">
                  {processSteps.map((step, idx) => (
                    <div key={idx} className="grid grid-cols-[30px_1fr] gap-4 py-4 border-b border-white/10 last:border-0">
                      <span className="font-mono text-[11px] text-rg-accent leading-6">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm text-white/80 leading-relaxed">
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
          
          <div className="mt-12">
            <Reveal delay={600}>
              <p className="font-mono text-[10px] tracking-widest uppercase text-white/30">
                All information is treated in confidence.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Main Form Area */}
      <div className="bg-rg-ink-mute text-white p-[clamp(60px,8vw,120px)]">
        <form onSubmit={handleSubmit} className="max-w-3xl">
          {/* Section A: About You */}
          <div className="mb-20">
            <Reveal>
              <DisplayHeading as="h2" size="md" className="mb-10">Who are <em>we speaking with</em>?</DisplayHeading>
            </Reveal>
            
            <Reveal delay={200}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Full name *</label>
                  <input name="name" value={formData.name} onChange={handleChange} required className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Role / Title</label>
                  <input name="role" value={formData.role} onChange={handleChange} className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Organisation *</label>
                  <input name="org" value={formData.org} onChange={handleChange} required className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Sector</label>
                  <select name="sector" value={formData.sector} onChange={handleChange} className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors cursor-pointer appearance-none">
                    <option value="" className="text-black">Select…</option>
                    <option className="text-black">Corporate / Commercial</option>
                    <option className="text-black">Hospitality</option>
                    <option className="text-black">Healthcare</option>
                    <option className="text-black">Diplomatic / Government</option>
                    <option className="text-black">Education</option>
                    <option className="text-black">Industrial / Manufacturing</option>
                    <option className="text-black">Private Residence</option>
                    <option className="text-black">Other</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Email *</label>
                  <input name="email" type="email" value={formData.email} onChange={handleChange} required className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Phone</label>
                  <input name="phone" value={formData.phone} onChange={handleChange} className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors" />
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal variant="line"><hr className="border-white/20 mb-20" /></Reveal>

          {/* Section B: The Property */}
          <div className="mb-20">
            <Reveal>
              <DisplayHeading as="h2" size="md" className="mb-10">Tell us about <em>the site</em>.</DisplayHeading>
            </Reveal>

            <Reveal delay={200}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">City / Country *</label>
                  <input name="location" value={formData.location} onChange={handleChange} required className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Property type</label>
                  <select name="prop_type" value={formData.prop_type} onChange={handleChange} className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors cursor-pointer appearance-none">
                    <option value="" className="text-black">Select…</option>
                    <option className="text-black">Single building</option>
                    <option className="text-black">Multi-building campus</option>
                    <option className="text-black">Estate / Residence</option>
                    <option className="text-black">Distributed portfolio</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Approximate floor area (sqm)</label>
                  <input name="area" type="number" value={formData.area} onChange={handleChange} className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Headcount on site</label>
                  <input name="headcount" type="number" value={formData.headcount} onChange={handleChange} className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors" />
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal variant="line"><hr className="border-white/20 mb-20" /></Reveal>

          {/* Section C: The Brief */}
          <div className="mb-20">
            <Reveal>
              <DisplayHeading as="h2" size="md" className="mb-10">Which services are you <em>exploring</em>?</DisplayHeading>
            </Reveal>

            <Reveal delay={200}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { value: "ifm", label: "Integrated Facility Management (full IFM)" },
                  { value: "technical", label: "Technical & Engineering services" },
                  { value: "workplace", label: "Workplace Support & Operations" },
                  { value: "hospitality", label: "Hospitality & Housekeeping" },
                  { value: "ev", label: "EV charging infrastructure" },
                  { value: "fleet", label: "Vehicle & fleet services" },
                  { value: "bmhfm", label: "BUILD MY HOME FOR ME® programme" },
                  { value: "bespoke", label: "Other bespoke / specialist commission" },
                ].map((svc) => (
                  <label key={svc.value} className="flex gap-4 items-start p-4 border border-white/20 hover:border-white transition-colors cursor-pointer group">
                    <input type="checkbox" name="svc" value={svc.value} onChange={handleCheck} className="mt-1 accent-white" />
                    <span className="text-sm text-white/80 group-hover:text-white transition-colors">{svc.label}</span>
                  </label>
                ))}
              </div>
            </Reveal>

            <Reveal delay={400}>
              <div className="flex flex-col gap-2 mt-10">
                <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Brief description of the requirement</label>
                <textarea name="brief" value={formData.brief} onChange={handleChange} rows={5} placeholder="A few sentences on the property, current arrangement, and what you'd like to change." className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors resize-none placeholder:text-white/30" />
              </div>
            </Reveal>
          </div>

          <Reveal variant="line"><hr className="border-white/20 mb-20" /></Reveal>

          {/* Section D: Timeline */}
          <div className="mb-20">
            <Reveal>
              <DisplayHeading as="h2" size="md" className="mb-10">When would you <em>like to start</em>?</DisplayHeading>
            </Reveal>

            <Reveal delay={200}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Target mobilisation date</label>
                  <input name="target_date" type="date" value={formData.target_date} onChange={handleChange} className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-white/70">Urgency</label>
                  <select name="urgency" value={formData.urgency} onChange={handleChange} className="bg-transparent border-b border-white/20 p-3 focus:border-white outline-none transition-colors cursor-pointer appearance-none">
                    <option value="" className="text-black">Select…</option>
                    <option className="text-black">Exploratory — researching options</option>
                    <option className="text-black">Within 6 months</option>
                    <option className="text-black">Within 3 months</option>
                    <option className="text-black">Urgent — within 30 days</option>
                  </select>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={600}>
            <div className="pt-12 border-t border-white/20 space-y-6">
              {status === "error" && (
                <p className="text-red-500 text-xs font-bold tracking-tight">An unexpected network error blocked submission. Please try again.</p>
              )}
              <div className="flex flex-col md:flex-row items-center gap-8 w-full">
                <p className="text-xs text-white/60 max-w-[40ch] grow">
                  By submitting, you consent to Raymond Gray contacting you about your enquiry. We will not share your details with third parties.
                </p>
                <button type="submit" disabled={status === "loading"} className="rg-btn bg-white text-rg-ink-mute hover:bg-white/90 px-12 h-[60px] w-full md:w-fit justify-center shrink-0">
                  {status === "loading" ? "Processing..." : "Submit Pre-Mobilisation"} <span>→</span>
                </button>
              </div>
            </div>
          </Reveal>
        </form>
      </div>
    </main>
  );
}
