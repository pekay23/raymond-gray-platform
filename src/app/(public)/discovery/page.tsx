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
      <section className="rg-discovery-head px-(--rg-pad-x) py-24 flex flex-col items-center text-center">
        <Reveal>
          <div className="text-center max-w-2xl">
            <div className="w-20 h-20 bg-rg-success/10 rounded-full flex items-center justify-center mx-auto mb-10">
              <span className="text-rg-success text-3xl font-bold">✓</span>
            </div>

            <DisplayHeading as="h1" size="xl" className="mt-6 mb-8 italic-font font-light italic">
              Thank you. <em>We&rsquo;ll be in touch.</em>
            </DisplayHeading>
            <p className="text-xl text-rg-ink-soft leading-relaxed mb-10">
              A senior team member will respond within two business days with next steps,
              a proposed site visit window, and the team you&rsquo;ll be working with.
            </p>
            <div className="bg-rg-bg-2 p-6 border border-rg-line inline-block">
              <p className="font-mono text-sm tracking-widest text-rg-ink-mute">
                Reference — <strong className="text-rg-accent font-medium">{refId}</strong>
              </p>
            </div>
            <div className="mt-12">
              <button onClick={() => setStatus("idle")} className="rg-btn rg-btn-outline">
                Submit another inquiry
              </button>
            </div>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <main className="rg-public relative min-h-screen bg-rg-bg text-rg-ink">
      {/* Hero Section */}
      <section className="rg-page-hero flex flex-col items-center justify-center text-center" data-screen-label="Pre-Mobilisation">
        <div className="rg-hero-media" aria-hidden="true">
          <Reveal variant="img" className="h-full w-full">
            <Image
              src="/images/heros/hero-discovery.webp"
              alt="Discovery Process"
              fill
              sizes="100vw"
              priority
              className="object-cover scale-110 transition-transform duration-1000 ease-out brightness-[0.8] contrast-[1.1]"
            />
          </Reveal>
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-(--rg-pad-x)">
          <Reveal>
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-white/80 block mb-8">Discovery</span>
            <DisplayHeading as="h1" size="xl" className="text-white m-0 drop-shadow-sm [&_em]:text-rg-accent-light">
              A <em>structured</em> way to begin a conversation.
            </DisplayHeading>
            <p className="text-white/80 text-xl mt-8 max-w-2xl mx-auto leading-relaxed">
              Tell us about the property, the brief, and the timeline. A senior
              team member will respond within two business days with next steps.
            </p>
          </Reveal>
        </div>
      </section>

      <div className="py-(--rg-section-y) px-(--rg-pad-x) flex flex-col items-center">
        <div className="w-full max-w-4xl">
          {/* What Happens Next */}
          <Reveal delay={300}>
            <div className="mb-24">
              <p className="font-mono text-xs tracking-widest uppercase text-rg-ink-mute mb-8">
                <span className="text-rg-accent mr-2">→</span>What happens next
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {processSteps.map((step, idx) => (
                  <div key={idx} className="flex gap-4 items-start">
                    <span className="font-mono text-xl font-bold text-rg-accent leading-none pt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm text-rg-ink-soft leading-relaxed">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Main Form Area */}
          <form onSubmit={handleSubmit} className="w-full">
            <Reveal>
              <p className="font-mono text-xs tracking-widest uppercase text-rg-ink-mute mb-16 text-center">
                All information is treated in confidence.
              </p>
            </Reveal>

            {/* Section A: About You */}
            <div className="mb-20">
              <Reveal>
                <DisplayHeading as="h2" size="md" className="mb-10">Who are <em>we speaking with</em>?</DisplayHeading>
              </Reveal>
              
              <Reveal delay={200}>
                <div className="flex flex-col gap-8">
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Full name *</label>
                    <input name="name" value={formData.name} onChange={handleChange} required className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Role / Title</label>
                    <input name="role" value={formData.role} onChange={handleChange} className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Organisation *</label>
                    <input name="org" value={formData.org} onChange={handleChange} required className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Sector</label>
                    <select name="sector" value={formData.sector} onChange={handleChange} className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors cursor-pointer appearance-none">
                      <option value="">Select…</option>
                      <option>Corporate / Commercial</option>
                      <option>Hospitality</option>
                      <option>Healthcare</option>
                      <option>Diplomatic / Government</option>
                      <option>Education</option>
                      <option>Industrial / Manufacturing</option>
                      <option>Private Residence</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Email *</label>
                    <input name="email" type="email" value={formData.email} onChange={handleChange} required className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Phone</label>
                    <input name="phone" value={formData.phone} onChange={handleChange} className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors" />
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal variant="line"><hr className="border-rg-line mb-20" /></Reveal>

            {/* Section B: The Property */}
            <div className="mb-20">
              <Reveal>
                <DisplayHeading as="h2" size="md" className="mb-10">Tell us about <em>the site</em>.</DisplayHeading>
              </Reveal>

              <Reveal delay={200}>
                <div className="flex flex-col gap-8">
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">City / Country *</label>
                    <input name="location" value={formData.location} onChange={handleChange} required className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Property type</label>
                    <select name="prop_type" value={formData.prop_type} onChange={handleChange} className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors cursor-pointer appearance-none">
                      <option value="">Select…</option>
                      <option>Single building</option>
                      <option>Multi-building campus</option>
                      <option>Estate / Residence</option>
                      <option>Distributed portfolio</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Approximate floor area (sqm)</label>
                    <input name="area" type="number" value={formData.area} onChange={handleChange} className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Headcount on site</label>
                    <input name="headcount" type="number" value={formData.headcount} onChange={handleChange} className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors" />
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal variant="line"><hr className="border-rg-line mb-20" /></Reveal>

            {/* Section C: The Brief */}
            <div className="mb-20">
              <Reveal>
                <DisplayHeading as="h2" size="md" className="mb-10">Which services are you <em>exploring</em>?</DisplayHeading>
              </Reveal>

              <Reveal delay={200}>
                <div className="flex flex-col gap-4">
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
                    <label key={svc.value} className="flex gap-4 items-center p-4 border border-rg-line hover:border-rg-accent transition-colors cursor-pointer group">
                      <input type="checkbox" name="svc" value={svc.value} onChange={handleCheck} className="accent-rg-accent" />
                      <span className="text-sm text-rg-ink-soft group-hover:text-rg-ink transition-colors">{svc.label}</span>
                    </label>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="flex flex-col gap-2 mt-10">
                  <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Brief description of the requirement</label>
                  <textarea name="brief" value={formData.brief} onChange={handleChange} rows={5} placeholder="A few sentences on the property, current arrangement, and what you'd like to change." className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors resize-none" />
                </div>
              </Reveal>
            </div>

            <Reveal variant="line"><hr className="border-rg-line mb-20" /></Reveal>

            {/* Section D: Timeline */}
            <div className="mb-20">
              <Reveal>
                <DisplayHeading as="h2" size="md" className="mb-10">When would you <em>like to start</em>?</DisplayHeading>
              </Reveal>

              <Reveal delay={200}>
                <div className="flex flex-col gap-8">
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Target mobilisation date</label>
                    <input name="target_date" type="date" value={formData.target_date} onChange={handleChange} className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Urgency</label>
                    <select name="urgency" value={formData.urgency} onChange={handleChange} className="bg-transparent border-b border-rg-line pb-2 focus:border-rg-accent outline-none transition-colors cursor-pointer appearance-none">
                      <option value="">Select…</option>
                      <option>Exploratory — researching options</option>
                      <option>Within 6 months</option>
                      <option>Within 3 months</option>
                      <option>Urgent — within 30 days</option>
                    </select>
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal delay={600}>
              <div className="pt-12 border-t border-rg-line space-y-6">
                {status === "error" && (
                  <p className="text-red-500 text-xs font-bold tracking-tight">An unexpected network error blocked submission. Please try again.</p>
                )}
                <div className="flex flex-col md:flex-row items-center gap-8 w-full">
                  <p className="text-xs text-rg-ink-mute max-w-[40ch] grow">
                    By submitting, you consent to Raymond Gray contacting you about your enquiry. We will not share your details with third parties.
                  </p>
                  <button type="submit" disabled={status === "loading"} className="rg-btn rg-btn-filled px-12 h-[60px] w-full md:w-fit justify-center shrink-0">
                    {status === "loading" ? "Processing..." : "Submit Pre-Mobilisation"} <span>→</span>
                  </button>
                </div>
              </div>
            </Reveal>
          </form>
        </div>
      </div>
    </main>
  );
}
