"use client";

import { useState, useRef } from "react";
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
import { 
  Building, 
  CheckCircle2, 
  UploadCloud, 
  Plus, 
  Trash2, 
  FileText, 
  TrendingUp, 
  ShieldCheck, 
  Search 
} from "lucide-react";
import { LocationPicker, type LocationData } from "@/components/location/LocationPicker";

export default function ModernBuildingAuditPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // CLOUDINARY CONFIG FROM SOURCE VAULT
  const CLOUDINARY_CLOUD_NAME = "dvjxdxhdr";
  const CLOUDINARY_UPLOAD_PRESET = "raymond_uploads";

  // Dynamic State for Systems & Equipment
  const [systems, setSystems] = useState([
    { type: "", quantity: "", age: "", condition: "" }
  ]);

  const [formData, setFormData] = useState({
    facilityType: "",
    buildingAge: "",
    totalArea: "",
    floors: "",
    occupancy: "",
    location: null as LocationData | null,
    challenges: "",
    goals: "",
    name: "",
    position: "",
    company: "",
    phone: "",
    email: "",
    agreed: false
  });

  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<"idle" | "uploading" | "loading" | "success" | "error">("idle");

  // Handlers
  const addSystem = () => setSystems([...systems, { type: "", quantity: "", age: "", condition: "" }]);
  const removeSystem = (index: number) => setSystems(systems.filter((_, i) => i !== index));
  
  const updateSystem = (index: number, field: string, value: string) => {
    const newSystems = [...systems];
    // @ts-ignore
    newSystems[index][field] = value;
    setSystems(newSystems);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles(prev => [...prev, ...Array.from(e.target.files || [])]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const isFormValid = formData.facilityType && formData.name && formData.phone && formData.agreed;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.agreed) return;

    let fileUrls: string[] = [];

    // 1. Upload Files to Cloudinary (Vault Engine Replication)
    if (files.length > 0) {
      setStatus("uploading");
      try {
        const uploadPromises = files.map(async (file) => {
          const uploadData = new FormData();
          uploadData.append("file", file);
          uploadData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

          const uploadRes = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
            { method: "POST", body: uploadData }
          );
          if (!uploadRes.ok) throw new Error("Upload fail");
          const uploadJson = await uploadRes.json();
          return uploadJson.secure_url;
        });
        fileUrls = await Promise.all(uploadPromises);
      } catch (err) {
        console.error(err);
        setStatus("error");
        return;
      }
    }

    setStatus("loading");

    const systemsLog = systems.map(s =>
      `- ${s.type || 'N/A'}: Qty ${s.quantity}, Age ${s.age}, Cond ${s.condition}`
    ).join("\n");

    const message = `
      REQ TYPE: Building Audit & FM Assessment
      FACILITY: ${formData.facilityType}
      AGE: ${formData.buildingAge}
      SIZE: ${formData.totalArea} (${formData.floors} floors)
      OCCUPANCY: ${formData.occupancy}
      LOCATION: ${formData.location?.address || "Via Map"}
      
      --- SYSTEMS LIST ---
      ${systemsLog}
      
      CHALLENGES: ${formData.challenges}
      GOALS: ${formData.goals}
      CONTACT: ${formData.name} (${formData.position} @ ${formData.company})
      ATTACHMENTS: ${fileUrls.length > 0 ? fileUrls.join("\n") : "None"}
      
      COMMERCIAL AGREEMENT: Yes (GHS 5,000 Fixed Fee)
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
          serviceType: "Building Audit",
          message,
        }),
      });
      
      if (res.ok) {
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  return (
    <main className="rg-public relative">
      
      {/* EDITORIAL HERO */}
      <section className="rg-page-hero">
        <div className="rg-hero-media" aria-hidden="true">
          <Image 
            src="/images/bia.webp" 
            alt="Building Analysis" 
            fill 
            priority 
            className="object-cover opacity-40" 
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#0a0f14] via-[#0a0f14]/60 to-transparent" />
        </div>
        
        <div className="relative z-10">
          <Reveal delay={100}>
            <div className="flex items-center gap-3 mb-6">
              <span className="rg-eyebrow text-white/70 border-l-white/30!">Condition Assessment</span>
            </div>
          </Reveal>

          <Reveal variant="line" delay={300}>
            <DisplayHeading as="h1" size="xl" className="text-white font-light tracking-tight">
              Audited Intel. <br />
              <em className="text-rg-accent not-italic font-serif">Optimized</em> Assets.
            </DisplayHeading>
          </Reveal>

          <div className="rg-page-hero-bottom mt-12 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] items-end gap-8">
            <Reveal delay={500}>
              <p className="rg-lede text-white/80 max-w-2xl">
                A comprehensive, field-verified audit is the requisite baseline for safe, efficient, 
                and commercially predictable facility governance. Request an inspection slot below.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* INTEGRATED OPERATIONAL LAYER */}
      <SectionShell className="py-24 bg-rg-bg-2" data-screen-label="Audit Details">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-16 lg:gap-24 items-start">
          
          {/* LEFT: COMMERCIALS & FRAMEWORK */}
          <div className="flex flex-col gap-8 lg:sticky lg:top-32">
            <Reveal>
              <div>
                <span className="rg-eyebrow text-rg-ink-mute mb-4"><span className="num">Cost</span>Pricing Terms</span>
                <DisplayHeading as="h2" size="lg" className="mb-6 text-rg-ink">Simple Pricing, Clear Rebate.</DisplayHeading>
                <p className="text-rg-ink-soft text-sm font-medium leading-relaxed mb-8">
                  We provide clear details of your building's health. Part of the fee is credited back to you if you choose our full management services later.
                </p>
              </div>
            </Reveal>

            {/* Fee & Rebate Panel */}
            <Reveal delay={200}>
              <div className="bg-rg-ink text-white border border-rg-ink p-10 shadow-2xl relative overflow-hidden group">
                <div className="absolute -right-10 -top-10 opacity-5 group-hover:opacity-10 transition-opacity">
                  <TrendingUp className="w-48 h-48" />
                </div>
                <div className="relative z-10">
                  <h3 className="font-serif italic text-lg text-rg-accent mb-2">Single-Site Comprehensive Audit</h3>
                  <div className="font-mono text-4xl font-bold tracking-tighter mb-6">GHS 5,000</div>
                  
                  <hr className="border-white/10 mb-6" />
                  
                  <div className="flex gap-4 items-start p-5 bg-white/5 border border-white/10 rounded-sm backdrop-blur-sm">
                    <div className="w-8 h-8 rounded-full bg-rg-accent flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4 text-rg-ink" />
                    </div>
                    <div>
                      <span className="block font-bold text-sm uppercase tracking-wider mb-1">80% Value Recapture</span>
                      <p className="text-white/70 text-xs leading-relaxed m-0">
                        <strong className="text-white">GHS 4,000</strong> is automatically credited back toward 
                        your first finalized annual facility management mobilization invoice.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Scope Recap */}
            <Reveal delay={300}>
              <div className="bg-white border border-rg-line p-8 shadow-sm">
                <h4 className="font-bold text-sm text-rg-ink uppercase tracking-widest border-b border-rg-line pb-4 mb-4">Target Evaluation Spheres</h4>
                <ul className="flex flex-col gap-3">
                  {[
                    "Structural Core & Envelope Integrity",
                    "LV Power Distribution & Code Compliance",
                    "Hydraulics, Pumps & Ingress Defenses",
                    "HVAC Logic & Thermodynamic Stability",
                    "Active Life-Safety & Egress Controls"
                  ].map(item => (
                            <li key={item} className="flex gap-3 items-start text-xs text-rg-ink-soft font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-rg-accent shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          {/* RIGHT: THE DYNAMIC ENGINE */}
          <div className="w-full">
            <AdvancedFormContainer
              title="Book Building Audit"
              eyebrow="Audit Form"
              subtitle="Provide building details so we can plan the inspection."
              status={status === "uploading" ? "loading" : status}
              resetStatus={() => setStatus("idle")}
              submitDisabled={!isFormValid}
              submitLabel="Submit Audit Request"
              onSubmit={handleSubmit}
              successTitle="Request Sent!"
              successMessage="We received your request. One of our managers will call you within 24 hours to set a date."
            >
              
              {/* Sub-Heading: Facility Profile */}
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rg-ink font-bold flex items-center gap-2 mb-6 border-b border-rg-line-soft pb-2 w-full">
                  <Building className="w-3.5 h-3.5" /> Building Details
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormLabel label="Building Type" required>
                    <Select 
                      name="facilityType"
                      value={formData.facilityType}
                      onChange={handleChange}
                      options={[
                        {label: "Commercial Building", value: "Commercial Building"},
                        {label: "Office Building", value: "Office Building"},
                        {label: "Apartment Block", value: "Residential"},
                        {label: "Gated Community", value: "Gated Community"},
                        {label: "Shopping Mall", value: "Shopping Mall"},
                        {label: "Hotel", value: "Hotel"},
                        {label: "Industrial Site", value: "Industrial"},
                        {label: "Other", value: "Other"}
                      ]}
                    />
                  </FormLabel>

                  <FormLabel label="Building Age">
                    <Select 
                      name="buildingAge"
                      value={formData.buildingAge}
                      onChange={handleChange}
                      options={[
                        {label: "New Construction (Pre-Occ)", value: "New"},
                        {label: "≤ 5 Years Old", value: "<5"},
                        {label: "5 - 10 Years", value: "5-10"},
                        {label: "10 - 20 Years", value: "10-20"},
                        {label: "Legacy (20+ Years)", value: "20+"}
                      ]}
                    />
                  </FormLabel>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <FormLabel label="Total Size (approx)">
                    <Input name="totalArea" value={formData.totalArea} onChange={handleChange} placeholder="e.g., 12,000 sqm" />
                  </FormLabel>
                  <FormLabel label="Number of Floors">
                    <Input name="floors" value={formData.floors} onChange={handleChange} placeholder="e.g., 8" />
                  </FormLabel>
                </div>

                <div className="mt-6">
                  <FormLabel label="How is it currently used?">
                    <Textarea 
                      name="occupancy" 
                      value={formData.occupancy} 
                      onChange={handleChange} 
                      placeholder="Describe active daily headcount, major tenants, or density configuration..."
                      rows={2}
                    />
                  </FormLabel>
                </div>
              </div>

              {/* Geolocation Lock */}
              <div className="mt-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rg-ink font-bold mb-4 block">Address / Location</span>
                <div className="bg-rg-bg-2 border border-rg-line p-2">
                  <LocationPicker
                    value={formData.location}
                    onChange={(loc) => setFormData({ ...formData, location: loc })}
                    required
                  />
                </div>
              </div>

              <hr className="border-rg-line-soft" />

              {/* COMPLEX DYNAMIC REPEATER: Building Systems */}
              <div>
                <div className="flex items-center justify-between border-b border-rg-line-soft pb-2 mb-6 w-full">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rg-ink font-bold flex items-center gap-2">
                    <Search className="w-3.5 h-3.5" /> List Major Systems (Optional)
                  </span>
                  <button 
                    type="button" 
                    onClick={addSystem}
                    className="flex items-center gap-1.5 px-3 py-1 bg-rg-bg-2 border border-rg-line text-rg-ink font-mono text-[9px] font-bold uppercase tracking-widest hover:bg-white hover:border-rg-ink transition-all"
                  >
                    <Plus className="w-3 h-3" /> Add Row
                  </button>
                </div>

                <div className="flex flex-col gap-3">
                  {systems.map((sys, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-3 items-center bg-white border border-rg-line p-3 group relative animate-in slide-in-from-bottom-1 duration-200">
                      
                      {/* Type Selection */}
                      <div className="col-span-12 md:col-span-4">
                        <select 
                          value={sys.type} 
                          onChange={(e) => updateSystem(idx, 'type', e.target.value)}
                          className="w-full h-10 px-3 border border-rg-line bg-rg-bg-2 font-mono text-[11px] uppercase tracking-wide text-rg-ink outline-none focus:border-rg-accent"
                        >
                          <option value="">-- System Type --</option>
                          <option value="Generator">Generator / Power</option>
                          <option value="HVAC">HVAC / Cooling</option>
                          <option value="Plumbing">Hydraulics / Pump</option>
                          <option value="Lifts">Vertical Transport (Lift)</option>
                          <option value="Fire">Active Fire Safety</option>
                          <option value="Electrical">Main LV Boards</option>
                          <option value="Other">Other Component</option>
                        </select>
                      </div>

                      {/* Qty */}
                      <div className="col-span-4 md:col-span-2">
                        <input 
                          placeholder="Qty" 
                          value={sys.quantity}
                          onChange={(e) => updateSystem(idx, 'quantity', e.target.value)}
                          className="w-full h-10 px-3 border border-rg-line bg-rg-bg-2 text-xs font-medium outline-none focus:border-rg-accent"
                        />
                      </div>

                      {/* Condition */}
                      <div className="col-span-5 md:col-span-4">
                        <select 
                          value={sys.condition} 
                          onChange={(e) => updateSystem(idx, 'condition', e.target.value)}
                          className="w-full h-10 px-3 border border-rg-line bg-rg-bg-2 text-xs font-medium outline-none focus:border-rg-accent"
                        >
                          <option value="">Condition...</option>
                          <option value="Optimal">Working Well</option>
                          <option value="Degraded">Needs Attention</option>
                          <option value="Offline">Not Working</option>
                          <option value="Unknown">Not Sure</option>
                        </select>
                      </div>

                      {/* Actions */}
                      <div className="col-span-3 md:col-span-2 flex justify-end">
                        {idx > 0 && (
                          <button 
                            type="button" 
                            onClick={() => removeSystem(idx)}
                            className="p-2 text-rg-ink-mute hover:text-rg-destructive transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Context Texts */}
              <div className="grid grid-cols-1 gap-6 mt-6">
                <FormLabel label="Current Maintenance Issues">
                  <Textarea 
                    name="challenges" 
                    value={formData.challenges} 
                    onChange={handleChange} 
                    placeholder="Mention any broken systems or repeated problems..."
                  />
                </FormLabel>
                <FormLabel label="What is the main goal of this audit?">
                  <Textarea 
                    name="goals" 
                    value={formData.goals} 
                    onChange={handleChange} 
                    placeholder="e.g. Cut costs, prepare for sale, general assessment..."
                    rows={2}
                  />
                </FormLabel>
              </div>

              <hr className="border-rg-line-soft" />

              {/* Stakeholder Matrix */}
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rg-ink font-bold mb-4 block">Your Contact Info</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormLabel label="Full Name" required>
                    <Input name="name" value={formData.name} onChange={handleChange} placeholder="Signatory" required />
                  </FormLabel>
                  <FormLabel label="Job Title / Position">
                    <Input name="position" value={formData.position} onChange={handleChange} placeholder="e.g., Director, PM" />
                  </FormLabel>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <FormLabel label="WhatsApp / Phone" required>
                    <Input name="phone" value={formData.phone} onChange={handleChange} placeholder="+233..." required />
                  </FormLabel>
                  <FormLabel label="Email Address" required>
                    <Input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="inbox@domain.com" required />
                  </FormLabel>
                </div>
              </div>

              {/* Document Attachment Wrapper */}
              <div className="mt-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rg-ink font-bold mb-3 block">Upload Documents (Optional)</span>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  multiple 
                />
                
                {files.length > 0 && (
                  <div className="mb-4 space-y-2">
                    {files.map((f, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-[11px] font-mono bg-white p-2 border border-rg-line text-rg-ink">
                        <FileText className="w-3.5 h-3.5 text-rg-accent" /> 
                        <span className="truncate">{f.name}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-rg-line bg-white p-8 text-center hover:border-rg-ink cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-3 group"
                >
                  <UploadCloud className="w-8 h-8 text-rg-ink-mute group-hover:text-rg-ink group-hover:scale-110 transition-all" />
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-rg-ink">Add Files</span>
                  <span className="text-rg-ink-soft text-[10px] italic">Click here to upload blueprints, manuals, or records</span>
                </div>
              </div>

              <hr className="border-rg-line-soft" />

              {/* The Ultimate Commercial Agreement */}
              <div className="mt-4 p-6 bg-rg-bg-2 border border-rg-line flex items-start gap-4 cursor-pointer hover:bg-white transition-all duration-300 select-none">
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
                  I authorize retrieval of audit directive. I explicitly acknowledge the <strong className="text-rg-ink">GHS 5,000 static fee</strong> structure, with the understanding that 80% acts as a latent credit line activated upon verified yearly FM procurement cycles.
                </label>
              </div>

            </AdvancedFormContainer>
          </div>

        </div>
      </SectionShell>

    </main>
  );
}
