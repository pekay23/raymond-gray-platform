"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

const SERVICES_LIST = [
  { value: "ifm", label: "Integrated Facility Management", dynamicQuestion: "What is your current operating model?" },
  { value: "technical", label: "Technical & Engineering", dynamicQuestion: "Are there critical environments (e.g., Data Centres, Labs)?" },
  { value: "workplace", label: "Workplace Support & Operations", dynamicQuestion: "Do you require front-of-house/reception services?" },
  { value: "hospitality", label: "Hospitality & Housekeeping", dynamicQuestion: "Estimated daily covers for catering?" },
  { value: "ev", label: "EV charging infrastructure", dynamicQuestion: "Number of charge points required?" },
  { value: "fleet", label: "Vehicle & fleet services", dynamicQuestion: "Approximate fleet size?" },
  { value: "bmhfm", label: "BUILD MY HOME FOR ME®", dynamicQuestion: "Do you already have architectural plans?" },
  { value: "bespoke", label: "Other bespoke / specialist", dynamicQuestion: "Please provide a short summary of the specialty." },
];

export default function NewServiceRequestPage() {
  const [step, setStep] = useState(1);
  const totalSteps = 4;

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
  const [dynamicFields, setDynamicFields] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [refId, setRefId] = useState("");
  const formLoadedAt = useRef(0);

  useEffect(() => {
    formLoadedAt.current = Date.now();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDynamicChange = (svcValue: string, val: string) => {
    setDynamicFields(prev => ({ ...prev, [svcValue]: val }));
  };

  const handleCheck = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    if (checked) {
      setServices([...services, value]);
    } else {
      setServices(services.filter((s) => s !== value));
      setDynamicFields(prev => {
        const next = { ...prev };
        delete next[value];
        return next;
      });
    }
  };

  const nextStep = () => {
    if (step < totalSteps) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step !== totalSteps) {
      nextStep();
      return;
    }
    
    setStatus("loading");

    let enhancedBrief = formData.brief;
    if (Object.keys(dynamicFields).length > 0) {
      enhancedBrief += "\n\n### Service-Specific Details:\n";
      services.forEach(svc => {
        const sDef = SERVICES_LIST.find(s => s.value === svc);
        if (sDef && dynamicFields[svc]) {
          enhancedBrief += `- **${sDef.dynamicQuestion}**: ${dynamicFields[svc]}\n`;
        }
      });
    }

    try {
      const response = await fetch("/api/public-discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          brief: enhancedBrief,
          services,
          formLoadedAt: formLoadedAt.current,
        }),
      });

      if (!response.ok) throw new Error("Failed to submit request.");

      const result = await response.json();
      
      setRefId(result.data.ref || `RG-REQ-${Math.floor(Math.random() * 10000)}`);
      setStatus("success");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error("Submission fault:", error);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="max-w-2xl mx-auto py-16 px-6 text-center">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-10">
          <Check className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight mb-4">
          Request <em className="text-primary not-italic">Submitted</em>
        </h1>
        <p className="text-muted-foreground text-lg leading-relaxed mb-8">
          A senior team member will respond within two business days with next steps.
        </p>
        <div className="bg-card border border-border/50 p-6 rounded-xl inline-block mb-8">
          <p className="font-mono text-sm tracking-widest text-muted-foreground">
            Reference — <strong className="text-foreground font-bold">{refId}</strong>
          </p>
        </div>
        <button onClick={() => { setStatus("idle"); setStep(1); }} className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="w-4 h-4" /> Submit another request
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold tracking-tight">New Service Request</h1>
        <p className="text-muted-foreground text-sm mt-1">Complete the steps below to submit a request.</p>
      </div>

      {/* Progress Steps */}
      <div className="mb-12 flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-px bg-border z-0"></div>
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-primary z-0 transition-all duration-500"
          style={{ width: `${((step - 1) / (totalSteps - 1)) * 100}%` }}
        ></div>
        {["Services", "Property", "Timeline", "Details"].map((label, idx) => {
          const s = idx + 1;
          return (
            <div key={s} className="relative z-10 flex flex-col items-center gap-2 bg-card px-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-colors ${
                step >= s ? "bg-primary text-primary-foreground" : "bg-muted border border-border text-muted-foreground"
              }`}>
                {step > s ? <Check className="w-4 h-4" /> : s}
              </div>
              <span className={`text-[10px] tracking-widest uppercase font-mono absolute -bottom-6 whitespace-nowrap ${
                step >= s ? "text-foreground" : "text-muted-foreground"
              }`}>{label}</span>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit}>
        {/* STEP 1: Services */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl font-bold mb-6">Which services are you exploring?</h2>
            <div className="flex flex-col gap-3">
              {SERVICES_LIST.map((svc) => {
                const isSelected = services.includes(svc.value);
                return (
                  <div key={svc.value} className={`border rounded-lg transition-all duration-300 ${isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                    <label className="flex gap-4 items-center p-4 cursor-pointer group">
                      <input type="checkbox" checked={isSelected} onChange={handleCheck} value={svc.value} className="accent-primary w-5 h-5 shrink-0" />
                      <span className={`text-sm transition-colors ${isSelected ? 'text-foreground font-medium' : 'text-muted-foreground group-hover:text-foreground'}`}>
                        {svc.label}
                      </span>
                    </label>
                    {isSelected && (
                      <div className="px-4 pb-4 pt-0 ml-9 animate-in fade-in slide-in-from-top-2">
                        <label className="text-[10px] tracking-widest uppercase mb-2 block text-primary font-mono">
                          {svc.dynamicQuestion}
                        </label>
                        <input 
                          type="text" 
                          value={dynamicFields[svc.value] || ""} 
                          onChange={(e) => handleDynamicChange(svc.value, e.target.value)} 
                          placeholder="Please specify..."
                          className="w-full bg-transparent border-b border-border/50 pb-2 focus:border-primary outline-none transition-colors text-sm" 
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex flex-col gap-2 mt-8">
              <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">General brief / comments</label>
              <textarea name="brief" value={formData.brief} onChange={handleChange} rows={3} placeholder="A few sentences on the property and what you'd like to change." className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors resize-none text-sm" />
            </div>
          </div>
        )}

        {/* STEP 2: Property */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl font-bold mb-6">Tell us about the site.</h2>
            <div className="flex flex-col gap-6 max-w-xl">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">City / Country *</label>
                <input name="location" value={formData.location} onChange={handleChange} required className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">Property type</label>
                <select name="prop_type" value={formData.prop_type} onChange={handleChange} className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors cursor-pointer appearance-none">
                  <option value="">Select…</option>
                  <option>Single building</option>
                  <option>Multi-building campus</option>
                  <option>Estate / Residence</option>
                  <option>Distributed portfolio</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">Floor area (sqm)</label>
                  <input name="area" type="number" value={formData.area} onChange={handleChange} className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">Headcount</label>
                  <input name="headcount" type="number" value={formData.headcount} onChange={handleChange} className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Timeline */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl font-bold mb-6">When would you like to start?</h2>
            <div className="flex flex-col gap-6 max-w-xl">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">Target mobilisation date</label>
                <input name="target_date" type="date" value={formData.target_date} onChange={handleChange} className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">Urgency</label>
                <select name="urgency" value={formData.urgency} onChange={handleChange} className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors cursor-pointer appearance-none">
                  <option value="">Select…</option>
                  <option>Exploratory — researching options</option>
                  <option>Within 6 months</option>
                  <option>Within 3 months</option>
                  <option>Urgent — within 30 days</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: About You */}
        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl font-bold mb-6">Who are we speaking with?</h2>
            <div className="flex flex-col gap-6 max-w-xl">
              <div className="grid grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">Full name *</label>
                  <input name="name" value={formData.name} onChange={handleChange} required className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">Role / Title</label>
                  <input name="role" value={formData.role} onChange={handleChange} className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">Organisation *</label>
                  <input name="org" value={formData.org} onChange={handleChange} required className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">Sector</label>
                  <select name="sector" value={formData.sector} onChange={handleChange} className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors cursor-pointer appearance-none">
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
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">Email *</label>
                  <input name="email" type="email" value={formData.email} onChange={handleChange} required className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-foreground font-mono">Phone</label>
                  <input name="phone" value={formData.phone} onChange={handleChange} className="bg-transparent border-b border-border pb-2 focus:border-primary outline-none transition-colors" />
                </div>
              </div>
            </div>
            {status === "error" && (
              <div className="mt-6 p-4 bg-destructive/10 border border-destructive text-destructive text-sm rounded-lg">
                An unexpected network error blocked submission. Please try again.
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="mt-12 pt-8 border-t border-border flex items-center justify-between">
          {step > 1 ? (
            <button type="button" onClick={prevStep} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : <div></div>}
          
          <button 
            type="submit" 
            disabled={status === "loading" || (step === 1 && services.length === 0)} 
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === "loading" ? "Processing..." : step === totalSteps ? "Submit Request" : "Continue"}
            {status !== "loading" && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </form>
    </div>
  );
}