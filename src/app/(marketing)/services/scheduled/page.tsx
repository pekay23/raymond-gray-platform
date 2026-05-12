"use client";

import { useState } from "react";
import Image from "next/image";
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
import { Calendar, ShieldCheck, MapPin, MessageCircle, Clock, Settings } from "lucide-react";
import { LocationPicker, type LocationData } from "@/components/location/LocationPicker";

export default function ProductionScheduledPage() {
  
  const [formData, setFormData] = useState({
    propertyType: "",
    repairCategory: "",
    date: "",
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
  
  // Validation
  const isFormValid = 
    formData.propertyType && 
    formData.repairCategory &&
    formData.date &&
    formData.description && 
    formData.name && 
    formData.phone && 
    formData.agreed;

  const generateWhatsAppLink = (id?: string) => {
    const baseUrl = "https://wa.me/233551010108";
    const text = `${id ? `*[REQ ID: ${id}]*\n` : ""}NEW SCHEDULED MAINTENANCE REQUEST:
    
*Client:* ${formData.name}
*Phone:* ${formData.phone}
*Property:* ${formData.propertyType}
*Category:* ${formData.repairCategory}
*Target Date:* ${formData.date} (${formData.timeWindow})
*Location:* ${formData.location?.address || "Via Map"}
*Notes:* ${formData.description}`;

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
      REQ TYPE: Scheduled Maintenance/Repair
      PROPERTY: ${formData.propertyType}
      CATEGORY: ${formData.repairCategory}
      DATE: ${formData.date} (${formData.timeWindow})
      LOCATION: ${formData.location?.address || "Via Map"}
      ACCESS: ${formData.accessInfo}
      ISSUE/TASK: ${formData.description}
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
          serviceType: "Scheduled Maintenance",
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
      
      {/* HERO */}
      <section className="rg-page-hero">
        <div className="rg-hero-media" aria-hidden="true">
          <Image 
            src="/images/schedmaint.webp" 
            alt="Scheduled Maintenance Planning" 
            fill 
            priority 
            className="object-cover opacity-50" 
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#0a0f14] via-[#0a0f14]/70 to-transparent" />
        </div>
        
        <div className="relative z-10">
          <Reveal delay={100}>
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-rg-accent text-white font-mono text-[10px] tracking-widest uppercase font-bold rounded-sm">
              <Calendar className="w-3 h-3" /> Planned Maintenance
            </span>
          </Reveal>

          <Reveal variant="line" delay={300}>
            <DisplayHeading as="h1" size="xl" className="text-white font-light tracking-tight mt-4">
              Structured Care. <br />
              <em className="text-rg-accent not-italic font-serif">Better</em> Rates.
            </DisplayHeading>
          </Reveal>

          <div className="mt-12">
            <Reveal delay={500}>
              <p className="rg-lede text-white/80 max-w-xl">
                Book non-urgent repairs or routine tasks 3–5 days ahead. 
                Guarantee reliability and capture efficient rates for your long-term upkeep.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* MAIN COLUMN WRAPPER */}
      <SectionShell className="py-24 bg-[#f8f9fa]" data-screen-label="Scheduled Request">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-16 lg:gap-24 items-start">
          
          {/* LEFT: Info Panel */}
          <div className="flex flex-col gap-10 lg:sticky lg:top-32">
            <Reveal>
              <div>
                <span className="rg-eyebrow text-rg-ink-mute mb-4"><span className="num">Plan</span>Fixed Terms</span>
                <DisplayHeading as="h2" size="lg" className="mb-6">Planned Work, Predictable Budgets.</DisplayHeading>
                <p className="text-rg-ink-soft leading-relaxed mb-8 font-medium">
                  Scheduling repairs ahead allows us to allocate equipment precisely, keeping costs low while maximizing quality.
                </p>
              </div>
            </Reveal>

            {/* Core Plan Card */}
            <Reveal delay={200}>
              <div className="border border-rg-line bg-white p-8 shadow-sm">
                <h3 className="font-serif italic text-xl text-rg-ink mb-6 border-b border-rg-line-soft pb-4 flex items-center gap-2">
                  Scheduled Fee Guide
                </h3>
                <div className="p-5 bg-rg-bg-2 border border-rg-line rounded-sm mb-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-bold text-rg-ink block text-lg">GHS 350</span>
                      <span className="text-[11px] font-mono text-rg-ink-soft uppercase tracking-wider">Flat Call-Out Fee</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-rg-ink-soft">Includes the 1st hour</span>
                    </div>
                  </div>
                </div>
                <ul className="space-y-4">
                  <li className="flex gap-3 items-start text-xs font-medium text-rg-ink-soft">
                    <Clock className="w-4 h-4 text-rg-accent shrink-0" />
                    <span>Additional hours billed @ GHS 350/hr</span>
                  </li>
                  <li className="flex gap-3 items-start text-xs font-medium text-rg-ink-soft">
                    <ShieldCheck className="w-4 h-4 text-rg-accent shrink-0" />
                    <span>Standard 60-day workmanship guarantee</span>
                  </li>
                  <li className="flex gap-3 items-start text-xs font-medium text-rg-ink-soft">
                    <Settings className="w-4 h-4 text-rg-accent shrink-0" />
                    <span>Parts quoted separately before fitting</span>
                  </li>
                </ul>
              </div>
            </Reveal>
          </div>

          {/* RIGHT: FORM LAYER */}
          <div className="w-full">
            <AdvancedFormContainer
              title="Schedule Your Visit"
              eyebrow="Maintenance Form"
              subtitle="Tell us what tasks you need completed and select a suitable date."
              status={status}
              resetStatus={() => setStatus("idle")}
              submitDisabled={!isFormValid}
              submitLabel="Book Scheduled Service"
              onSubmit={(e) => handleSubmit(e, false)}
              successTitle="Request Confirmed!"
              successMessage="Your slot is locked in. We will call or email you within one business day to finalize the precise timeslot."
            >
              
              {/* Block 1: Property Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormLabel label="Building Type" required>
                  <Select 
                    name="propertyType" 
                    value={formData.propertyType} 
                    onChange={handleChange}
                    options={[
                      {label: "Private Residence", value: "Private House"},
                      {label: "Office / Workplace", value: "Office"},
                      {label: "Apartment Unit", value: "Apartment"},
                      {label: "Guest House / Hotel", value: "Hotel"},
                      {label: "Industrial Facility", value: "Industrial"}
                    ]}
                  />
                </FormLabel>

                <FormLabel label="Type of Repair/Maintenance" required>
                  <Select 
                    name="repairCategory" 
                    value={formData.repairCategory} 
                    onChange={handleChange}
                    options={[
                      {label: "General Electrical", value: "Electrical"},
                      {label: "Plumbing / Fittings", value: "Plumbing"},
                      {label: "AC / HVAC Cleaning", value: "HVAC"},
                      {label: "Appliance Service", value: "Appliances"},
                      {label: "Generator Care", value: "Generators"},
                      {label: "IT / Carpentry / Locks", value: "Other"}
                    ]}
                  />
                </FormLabel>
              </div>

              {/* Block 2: Timing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormLabel label="Preferred Date (min 3 days ahead)" required>
                  <Input 
                    type="date" 
                    name="date" 
                    value={formData.date} 
                    onChange={handleChange} 
                    required 
                  />
                </FormLabel>
                
                <FormLabel label="Preferred Time Slot">
                  <Select 
                    name="timeWindow" 
                    value={formData.timeWindow} 
                    onChange={handleChange}
                    options={[
                      {label: "Morning (08:00 - 12:00)", value: "Morning"},
                      {label: "Afternoon (12:00 - 16:00)", value: "Afternoon"},
                      {label: "Flexible (Anytime)", value: "Flexible"}
                    ]}
                  />
                </FormLabel>
              </div>

              <FormLabel label="Detailed Job List / Description" required>
                <Textarea 
                  name="description" 
                  value={formData.description} 
                  onChange={handleChange} 
                  placeholder="Please list specific tasks, leaks, socket installations, or maintenance items..."
                  required
                />
              </FormLabel>

              {/* Location */}
              <div className="mt-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rg-ink font-bold mb-3 flex items-center gap-2 border-b border-rg-line-soft pb-2">
                  <MapPin className="w-3.5 h-3.5" /> Service Address
                </span>
                <div className="bg-rg-bg-2 border border-rg-line p-2">
                  <LocationPicker
                    value={formData.location}
                    onChange={(loc) => setFormData({ ...formData, location: loc })}
                  />
                </div>
              </div>

              <FormLabel label="Gate Codes or Entry Instructions">
                <Input 
                  name="accessInfo" 
                  value={formData.accessInfo} 
                  onChange={handleChange} 
                  placeholder="Directions or special instructions..." 
                />
              </FormLabel>

              <hr className="border-rg-line-soft" />

              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormLabel label="Full Name" required>
                  <Input name="name" value={formData.name} onChange={handleChange} placeholder="Your Name" required />
                </FormLabel>
                <FormLabel label="WhatsApp / Mobile" required>
                  <Input name="phone" value={formData.phone} onChange={handleChange} placeholder="+233..." required />
                </FormLabel>
              </div>

              <FormLabel label="Email Address" required>
                <Input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required />
              </FormLabel>

              {/* Agreement */}
              <div className="mt-2 p-5 bg-rg-bg-2 border border-rg-line rounded-sm flex items-start gap-4 cursor-pointer hover:bg-white hover:border-rg-ink/30 transition-all duration-300 select-none">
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
                  I agree to the scheduled fee of <strong className="text-rg-ink">GHS 350</strong> covering arrival and the first hour of work. I acknowledge parts will be billed separately.
                </label>
              </div>

              {/* Secondary WhatsApp */}
              <div className="relative -mt-2">
                <button 
                  type="button"
                  onClick={(e) => handleSubmit(e, true)}
                  disabled={status === "loading" || !isFormValid}
                  className="w-full flex items-center justify-center gap-2 py-3 text-xs font-mono tracking-widest uppercase border border-[#25D366] text-[#25D366] hover:bg-[#25D366]/5 transition-colors disabled:opacity-50 font-bold"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Book via WhatsApp Instead
                </button>
              </div>
              
            </AdvancedFormContainer>
          </div>

        </div>
      </SectionShell>

    </main>
  );
}
