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
import { Wrench, ShieldCheck, MapPin, MessageCircle, Settings } from "lucide-react";
import { LocationPicker, type LocationData } from "@/components/location/LocationPicker";

export default function ProductionServicingPage() {
  
  const [formData, setFormData] = useState({
    propertyType: "",
    equipmentType: "",
    serviceWindow: "",
    brand: "",
    model: "",
    capacity: "",
    age: "",
    lastService: "",
    issues: "",
    additionalEquipment: "",
    location: null as LocationData | null,
    name: "",
    phone: "",
    email: "",
    agreed: false
  });

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  
  // Validation: Minimum viable subset needed
  const isFormValid = 
    formData.propertyType && 
    formData.equipmentType &&
    formData.brand && 
    formData.name && 
    formData.phone && 
    formData.agreed;

  const generateWhatsAppLink = (id?: string) => {
    const baseUrl = "https://wa.me/233551010108";
    const text = `${id ? `*[REQ ID: ${id}]*\n` : ""}NEW EQUIPMENT SERVICING REQUEST:
    
*Client:* ${formData.name}
*Phone:* ${formData.phone}
*Property:* ${formData.propertyType}
*Equipment:* ${formData.equipmentType}
*Brand/Model:* ${formData.brand} ${formData.model}
*Window:* ${formData.serviceWindow}
*Location:* ${formData.location?.address || "Via Map"}
*Context:* ${formData.issues || "Standard Service"}`;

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
      REQ TYPE: Standard Equipment Servicing
      PROPERTY: ${formData.propertyType}
      EQUIPMENT: ${formData.equipmentType}
      BRAND/MODEL: ${formData.brand} ${formData.model}
      CAPACITY/AGE: ${formData.capacity} / ${formData.age}
      LAST SERVICE: ${formData.lastService}
      NOTES: ${formData.issues}
      WINDOW: ${formData.serviceWindow}
      LOCATION: ${formData.location?.address || "Via Map"}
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
          serviceType: "Equipment Servicing",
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
            alt="Equipment Servicing and Maintenance" 
            fill 
            priority 
            className="object-cover opacity-50" 
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#080c10] via-[#080c10]/70 to-transparent" />
        </div>
        
        <div className="relative z-10">
          <Reveal delay={100}>
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-600 text-white font-mono text-[10px] tracking-widest uppercase font-bold rounded-sm">
              <Wrench className="w-3 h-3" /> Equipment Servicing
            </span>
          </Reveal>

          <Reveal variant="line" delay={300}>
            <DisplayHeading as="h1" size="xl" className="text-white font-light tracking-tight mt-4">
              Peak <em className="text-emerald-400 not-italic font-serif">Performance</em>. <br />
              Zero Neglect.
            </DisplayHeading>
          </Reveal>

          <div className="mt-12">
            <Reveal delay={500}>
              <p className="rg-lede text-white/80 max-w-xl">
                Protect longevity for critical plant and utility equipment. 
                Book professional preventative care for generators, AC units, and water pumps.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT WRAPPER */}
      <SectionShell className="py-24 bg-rg-bg-2" data-screen-label="Servicing Request">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-16 lg:gap-24 items-start">
          
          {/* LEFT: FIXED DATA */}
          <div className="flex flex-col gap-10 lg:sticky lg:top-32">
            <Reveal>
              <div>
                <span className="rg-eyebrow text-rg-ink-mute mb-4"><span className="num">Rate</span>Servicing Fees</span>
                <DisplayHeading as="h2" size="lg" className="mb-6 text-rg-ink">Predictable Care, Professional Finish.</DisplayHeading>
                <p className="text-rg-ink-soft leading-relaxed mb-8 font-medium">
                  Every piece of hardware requires distinct consumables. Provide details below, and we'll deliver a bespoke, itemised servicing quotation.
                </p>
              </div>
            </Reveal>

            <Reveal delay={200}>
              <div className="border border-rg-line bg-white p-8 shadow-sm">
                <h3 className="font-serif italic text-xl text-rg-ink mb-6 border-b border-rg-line-soft pb-4">
                  Standard Call-Out
                </h3>
                <div className="p-5 bg-emerald-50/50 border border-emerald-100 rounded-sm mb-4 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-emerald-900 block text-lg">GHS 350</span>
                    <span className="text-[11px] font-mono text-emerald-700 uppercase tracking-wider">Site Diagnostic Fee</span>
                  </div>
                </div>
                <ul className="space-y-4 mt-6">
                  <li className="flex gap-3 items-start text-xs font-medium text-rg-ink-soft">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Authentic factory-approved parts used only.</span>
                  </li>
                  <li className="flex gap-3 items-start text-xs font-medium text-rg-ink-soft">
                    <Settings className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Digital service log update upon job sign-off.</span>
                  </li>
                </ul>
              </div>
            </Reveal>
          </div>

          {/* RIGHT: THE FORM */}
          <div className="w-full">
            <AdvancedFormContainer
              title="Request Servicing Quote"
              eyebrow="Equipment Details Form"
              subtitle="Provide equipment stats to receive a specific price quotation."
              status={status}
              resetStatus={() => setStatus("idle")}
              submitDisabled={!isFormValid}
              submitLabel="Submit Servicing Request"
              onSubmit={(e) => handleSubmit(e, false)}
              successTitle="Request Successfully Sent"
              successMessage="We've cached your specifications. A technical support agent will calculate and dispatch your formal quotation within 24 hours."
            >
              
              {/* Section 1: Categorization */}
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rg-ink font-bold mb-6 flex items-center gap-2 border-b border-rg-line-soft pb-2 w-full">
                <Settings className="w-3.5 h-3.5" /> Basic Categorisation
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <FormLabel label="Where is it located?" required>
                  <Select 
                    name="propertyType" 
                    value={formData.propertyType} 
                    onChange={handleChange}
                    options={[
                      {label: "Private Home", value: "Private House"},
                      {label: "Office Complex", value: "Office"},
                      {label: "Apartment Block", value: "Apartment"},
                      {label: "Industrial / Retail", value: "Industrial"}
                    ]}
                  />
                </FormLabel>

                <FormLabel label="What type of equipment?" required>
                  <Select 
                    name="equipmentType" 
                    value={formData.equipmentType} 
                    onChange={handleChange}
                    options={[
                      {label: "Power Generator", value: "Generator"},
                      {label: "Air Conditioning Units", value: "Air Conditioner"},
                      {label: "Water Pumping System", value: "Pump"},
                      {label: "UPS / Inverter Bank", value: "UPS"},
                      {label: "Commercial Refrigeration", value: "Refrigeration"}
                    ]}
                  />
                </FormLabel>
              </div>

              <FormLabel label="Preferred Day / Period">
                <Select 
                  name="serviceWindow" 
                  value={formData.serviceWindow} 
                  onChange={handleChange}
                  options={[
                    {label: "Mon-Fri: Morning (08:00-12:00)", value: "Morning"},
                    {label: "Mon-Fri: Afternoon (12:00-16:00)", value: "Afternoon"},
                    {label: "Weekends", value: "Weekend"},
                    {label: "Flexible Schedule", value: "Flexible"}
                  ]}
                />
              </FormLabel>

              {/* Section 2: Machine Profile */}
              <div className="mt-10 pt-6 bg-rg-bg rounded-sm border border-rg-line-soft p-6 space-y-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rg-ink font-bold flex items-center gap-2 mb-4">
                  Machine Specifications
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormLabel label="Make / Brand" required>
                    <Input name="brand" value={formData.brand} onChange={handleChange} placeholder="e.g. Perkins, LG, Cummins..." required />
                  </FormLabel>
                  <FormLabel label="Model / Series Number">
                    <Input name="model" value={formData.model} onChange={handleChange} placeholder="e.g. P150, Series 500..." />
                  </FormLabel>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormLabel label="Capacity / Load">
                    <Input name="capacity" value={formData.capacity} onChange={handleChange} placeholder="e.g. 150 kVA, 1.5 HP, 12000 BTU..." />
                  </FormLabel>
                  <FormLabel label="Estimated Unit Age">
                    <Input name="age" value={formData.age} onChange={handleChange} placeholder="e.g. 2 Years Old..." />
                  </FormLabel>
                </div>

                <FormLabel label="Approximate Date of Last Service">
                  <Input type="date" name="lastService" value={formData.lastService} onChange={handleChange} />
                </FormLabel>

                <FormLabel label="Describe any specific faults or sounds">
                  <Textarea 
                    name="issues" 
                    value={formData.issues} 
                    onChange={handleChange} 
                    rows={3} 
                    placeholder="E.g. Hard to start, leaking fluids, not cooling enough..." 
                  />
                </FormLabel>
              </div>

              {/* Block 3: Geography */}
              <div className="mt-8">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rg-ink font-bold mb-4 block">Site Location Address</span>
                <div className="bg-white border border-rg-line p-2">
                  <LocationPicker
                    value={formData.location}
                    onChange={(loc) => setFormData({ ...formData, location: loc })}
                  />
                </div>
              </div>

              <hr className="border-rg-line-soft mt-8" />

              {/* Block 4: Contact Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <FormLabel label="Full Name" required>
                  <Input name="name" value={formData.name} onChange={handleChange} placeholder="Account Contact" required />
                </FormLabel>
                <FormLabel label="WhatsApp / Mobile" required>
                  <Input name="phone" value={formData.phone} onChange={handleChange} placeholder="+233..." required />
                </FormLabel>
              </div>
              
              <FormLabel label="Active Email Address">
                <Input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="inbox@company.com" />
              </FormLabel>

              {/* Legal Loop */}
              <div className="mt-4 p-5 bg-rg-bg border border-rg-line-soft rounded-sm flex items-start gap-4 cursor-pointer select-none hover:border-rg-ink/40 transition-all duration-300">
                <input 
                  type="checkbox" 
                  id="agreed" 
                  name="agreed" 
                  checked={formData.agreed} 
                  onChange={handleChange} 
                  className="mt-1.5 w-4 h-4 cursor-pointer accent-rg-ink" 
                  required 
                />
                <label htmlFor="agreed" className="text-xs text-rg-ink-soft leading-relaxed cursor-pointer font-medium">
                  I accept the basic Call-Out diagnostic fee of <strong className="text-rg-ink">GHS 350</strong> and acknowledge that actual servicing parts and consumables will be estimated and billed separately.
                </label>
              </div>

              {/* Secondary WhatsApp Lock */}
              <div className="relative -mt-2">
                <button 
                  type="button"
                  onClick={(e) => handleSubmit(e, true)}
                  disabled={status === "loading" || !isFormValid}
                  className="w-full flex items-center justify-center gap-2 py-3 text-xs font-mono tracking-widest uppercase border border-[#25D366] text-[#25D366] hover:bg-[#25D366]/5 transition-colors disabled:opacity-50 font-bold"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Request Quote Via WhatsApp
                </button>
              </div>

            </AdvancedFormContainer>
          </div>

        </div>
      </SectionShell>
    </main>
  );
}
