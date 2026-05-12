"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  SectionShell, 
  DisplayHeading, 
  Reveal, 
  AdvancedFormContainer, 
  FormLabel, 
  Input, 
  Textarea, 
  Select 
} from "@/components/public";
import { Zap, ShieldCheck, MapPin, MessageCircle } from "lucide-react";
import { LocationPicker, type LocationData } from "@/components/location/LocationPicker";

export default function ProductionEmergencyPage() {
  // --- STATE ENGINE ---
  const [formData, setFormData] = useState({
    propertyType: "",
    urgency: "",
    repairCategory: "",
    timeWindow: "",
    description: "",
    location: null as LocationData | null,
    accessInfo: "",
    name: "",
    phone: "",
    email: "",
    agreed: false
  });

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  
  // Derived validation to ensure user doesn't click button prematurely
  const isFormValid = 
    formData.propertyType && 
    formData.urgency && 
    formData.description && 
    formData.name && 
    formData.phone && 
    formData.agreed;

  const generateWhatsAppLink = (id?: string) => {
    const baseUrl = "https://wa.me/233551010108";
    const text = `${id ? `*[REQ ID: ${id}]*\n` : ""}NEW EMERGENCY REPAIR REQUEST:
    
*Customer:* ${formData.name}
*WhatsApp:* ${formData.phone}
*Property:* ${formData.propertyType}
*Urgency:* ${formData.urgency}
*Location:* ${formData.location?.address || "Selected via map"}
*Issue:* ${formData.description}`;

    return `${baseUrl}?text=${encodeURIComponent(text)}`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e?: React.FormEvent, viaWhatsApp = false) => {
    if (e) e.preventDefault();
    if (!formData.agreed) return;
    setStatus("loading");

    const message = `
      REQ TYPE: Emergency/On-Demand Repair
      PROPERTY: ${formData.propertyType}
      URGENCY: ${formData.urgency}
      CATEGORY: ${formData.repairCategory}
      TIME: ${formData.timeWindow}
      LOCATION: ${formData.location?.address || "Via Location Picker"}
      ACCESS: ${formData.accessInfo}
      ISSUE: ${formData.description}
    `;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.location?.address || "",
          latitude: formData.location?.latitude,
          longitude: formData.location?.longitude,
          serviceType: "Emergency Repair",
          message,
        }),
      });
      
      const resData = await res.json();
      
      if (res.ok) {
        setStatus("success");
        if (viaWhatsApp) {
          window.open(generateWhatsAppLink(resData?.data?.id), "_blank");
        }
      } else {
        setStatus("error");
      }
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  };

  return (
    <main className="rg-public relative">
      
      {/* 1. HIGH-URGENCY HERO */}
      <section className="rg-page-hero">
        <div className="rg-hero-media" aria-hidden="true">
          <Image 
            src="/images/247emerg.webp" 
            alt="Emergency Incident Dispatch" 
            fill 
            priority 
            className="object-cover opacity-50" 
          />
          {/* Intense directional gradient */}
          <div className="absolute inset-0 bg-linear-to-t from-[#0a0f14] via-[#0a0f14]/60 to-transparent" />
        </div>
        
        <div className="relative z-10">
          <Reveal delay={100}>
            <div className="flex items-center gap-3 mb-6">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-rg-accent text-white font-mono text-[10px] tracking-widest uppercase font-bold rounded-sm shadow-[0_0_15px_rgba(var(--color-accent)/0.3)]">
                <Zap className="w-3 h-3" /> Help is Available Now
              </span>
            </div>
          </Reveal>

          <Reveal variant="line" delay={300}>
            <DisplayHeading as="h1" size="xl" className="text-white font-light tracking-tight">
              Critical Faults. <br />
              <em className="text-rg-accent not-italic font-serif">Fast-Track</em> Fixes.
            </DisplayHeading>
          </Reveal>

          <div className="rg-page-hero-bottom mt-12 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] items-end gap-8">
            <Reveal delay={500}>
              <p className="rg-lede text-white/80 max-w-2xl">
                We maintain 24/7 field capability for electrical failure, plumbing floods, and AC breakdown. 
                Submit your dispatch request below for immediate routing to our on-duty engineer team.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 2. TWO-COLUMN OPERATIONAL LAYER */}
      <SectionShell className="py-24 bg-[#f8f9fa]" data-screen-label="Repair Details">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-16 lg:gap-24 items-start">
          
          {/* Left: Context, Rates & Reliability Details */}
          <div className="flex flex-col gap-12 lg:sticky lg:top-32">
            <Reveal>
              <div>
                <span className="rg-eyebrow text-rg-ink-mute mb-4"><span className="num">Rates</span>Service Terms</span>
                <DisplayHeading as="h2" size="lg" className="mb-6">Clear Pricing, Fast Help.</DisplayHeading>
                <p className="text-rg-ink-soft leading-relaxed mb-8 font-medium">
                  All emergency dispatches carry fixed call-out rates based strictly on temporal response urgency. 
                  Zero hidden surcharges.
                </p>
              </div>
            </Reveal>

            {/* Visual Rates Matrix */}
            <Reveal delay={200}>
              <div className="border border-rg-line bg-white p-8 shadow-sm">
                <h3 className="font-serif italic text-lg text-rg-ink mb-6 border-b border-rg-line-soft pb-4 flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-rg-accent" /> Fee Structure (Inc. 1st Hour)
                </h3>
                <ul className="flex flex-col gap-5">
                  <RateLine label="Weekday Same-Day (4–8h)" price="GHS 500" sub="Mon-Fri, 8am - 5pm" />
                  <RateLine label="Weekend & Public Holiday" price="GHS 600" sub="Sat/Public Holidays, 9am - 3pm" />
                  <RateLine label="Sunday & Out-of-Hours" price="GHS 1,500" sub="Midnight to Dawn Windows" />
                  <li className="p-4 bg-rg-destructive/5 border-l-2 border-rg-destructive flex justify-between items-center mt-2">
                    <div>
                      <span className="font-bold text-rg-ink text-sm block">URGENT: ≤2-Hour Response</span>
                      <span className="text-[11px] font-mono text-rg-destructive uppercase tracking-wider">Any Day / Anytime</span>
                    </div>
                    <span className="font-bold text-rg-destructive text-xl">GHS 2,000</span>
                  </li>
                </ul>
                <p className="mt-6 text-[11px] font-mono text-rg-ink-mute text-center border-t border-rg-line-soft pt-4 uppercase tracking-wider">
                  Additional hours charged @ GHS 350/hr
                </p>
              </div>
            </Reveal>

            {/* Security Guarantee Slab */}
            <Reveal delay={300}>
              <div className="bg-rg-ink text-white p-8 border border-rg-ink group relative overflow-hidden">
                <div className="absolute -right-8 -bottom-8 text-white/5 group-hover:text-white/10 transition-all duration-700">
                  <ShieldCheck className="w-40 h-40" />
                </div>
                <div className="relative z-10">
                  <h4 className="font-serif italic text-xl mb-4 flex items-center gap-3 text-white!">
                    <ShieldCheck className="w-5 h-5 text-rg-accent" /> 60-Day Shield
                  </h4>
                  <p className="text-white/70 text-sm leading-relaxed m-0 italic font-light">
                    Every technician we dispatch is fully vetted and UK-trained. 
                    All repair labour is warrantied for 60 full days post-handover. 
                    If the fault recurs, we return for free.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right: Dynamic Form Wrapper */}
          <div>
            <AdvancedFormContainer
              title="Request Emergency Repair"
              eyebrow="Fast Action Form"
              subtitle="Tell us what's broken so we can send the right team immediately."
              status={status}
              resetStatus={() => setStatus("idle")}
              submitDisabled={!isFormValid}
              submitLabel="Confirm & Submit Request"
              onSubmit={(e) => handleSubmit(e, false)}
              successTitle="Request Sent!"
              successMessage="Your message has been received. We will call you back within 15 minutes to confirm timing."
            >
              
              {/* Grid: Core Setup */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormLabel label="Building Type" required>
                  <Select 
                    name="propertyType" 
                    value={formData.propertyType} 
                    onChange={handleChange}
                    options={[
                      {label: "Private Residence", value: "Private House"},
                      {label: "Office / Commercial", value: "Office"},
                      {label: "Industrial Facility", value: "Industrial"},
                      {label: "Apartment Complex", value: "Apartment"}
                    ]}
                  />
                </FormLabel>
                
                <FormLabel label="Urgency / Speed" required>
                  <Select 
                    name="urgency" 
                    value={formData.urgency} 
                    onChange={handleChange}
                    className="text-rg-destructive font-bold"
                    options={[
                      {label: "EMERGENCY (≤2 Hours)", value: "Emergency (≤2h)"},
                      {label: "Standard Same-Day", value: "Same-Day"},
                      {label: "Next-Day Scheduled", value: "Next-Day"}
                    ]}
                  />
                </FormLabel>
              </div>

              <FormLabel label="Type of Problem" required>
                <Select 
                  name="repairCategory" 
                  value={formData.repairCategory} 
                  onChange={handleChange}
                  options={[
                    {label: "Electrical Breakdown / Outage", value: "Electrical"},
                    {label: "Plumbing Emergency / Flood", value: "Plumbing"},
                    {label: "HVAC / Cooling System failure", value: "HVAC"},
                    {label: "Generator Mechanical failure", value: "Generators"},
                    {label: "Network / Security breach", value: "IT"},
                    {label: "Other Critical Event", value: "Other"}
                  ]}
                />
              </FormLabel>

              <FormLabel label="Explain what is broken" required>
                <Textarea 
                  name="description" 
                  value={formData.description} 
                  onChange={handleChange} 
                  placeholder="Example: Smoke emitting from circuit board; complete supply cut; water ingress via ceiling..."
                  required
                />
              </FormLabel>

              {/* Separation Label */}
              <span className="font-mono text-[10px] uppercase tracking-widest text-rg-ink-mute border-b border-rg-line-soft pb-2 mt-4 flex items-center gap-2">
                <MapPin className="w-3 h-3" /> 2. Confirm Your Location
              </span>

              <div className="w-full bg-rg-bg-2 border border-rg-line p-2">
                <LocationPicker
                  value={formData.location}
                  onChange={(loc) => setFormData({ ...formData, location: loc })}
                  required
                />
              </div>

              <FormLabel label="Gate Codes / Directions">
                <Input 
                  name="accessInfo" 
                  value={formData.accessInfo} 
                  onChange={handleChange} 
                  placeholder="Gate Codes, Keyholders, On-site instructions..." 
                />
              </FormLabel>

              {/* Split Contacts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <FormLabel label="Your Name" required>
                  <Input name="name" value={formData.name} onChange={handleChange} placeholder="Full Name" required />
                </FormLabel>
                <FormLabel label="WhatsApp / Phone" required>
                  <Input name="phone" value={formData.phone} onChange={handleChange} placeholder="+233..." required />
                </FormLabel>
              </div>

              <FormLabel label="Email Address" required>
                <Input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required />
              </FormLabel>

              {/* Mandatory Acknowledgment */}
              <div className="mt-4 p-5 bg-rg-bg-2 border border-rg-line rounded-sm flex items-start gap-4 cursor-pointer hover:bg-white hover:border-rg-ink/30 transition-all duration-300 select-none">
                <input 
                  type="checkbox" 
                  id="agreed"
                  name="agreed" 
                  className="mt-1.5 w-4 h-4 cursor-pointer accent-rg-ink" 
                  checked={formData.agreed}
                  onChange={handleChange}
                  required
                />
                <label htmlFor="agreed" className="text-xs text-rg-ink-soft leading-relaxed cursor-pointer font-medium">
                  I acknowledge the fixed call-out logic and authorize dispatch. I understand parts are charged separately, and that Raymond Gray functions as a <strong className="text-rg-ink">100% cashless operation</strong> via secure bank or mobile payment only.
                </label>
              </div>

              {/* Secondary WhatsApp Button injection point */}
              <div className="relative -mt-2">
                <button 
                  type="button"
                  onClick={(e) => handleSubmit(e, true)}
                  disabled={status === "loading" || !isFormValid}
                  className="w-full flex items-center justify-center gap-2 py-3 text-xs font-mono tracking-widest uppercase border border-[#25D366] text-[#25D366] hover:bg-[#25D366]/5 transition-colors disabled:opacity-50 font-bold"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Send Request via WhatsApp
                </button>
              </div>
              
            </AdvancedFormContainer>
          </div>

        </div>
      </SectionShell>

    </main>
  );
}

// Helper specific for the Rate Matrix
function RateLine({ label, price, sub }: { label: string, price: string, sub: string }) {
  return (
    <li className="flex justify-between items-start gap-4 border-b border-rg-line-soft last:border-0 pb-4">
      <div>
        <span className="text-sm font-bold text-rg-ink leading-tight block mb-1">{label}</span>
        <span className="text-[11px] font-mono text-rg-ink-mute uppercase tracking-wider leading-none">{sub}</span>
      </div>
      <span className="font-bold text-rg-ink text-base font-mono">{price}</span>
    </li>
  );
}
