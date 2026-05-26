"use client";

import { useState, useRef } from "react";
import { Loader2, Wrench, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { LocationPicker, type LocationData } from "@/components/location/LocationPicker";

export default function LegacyServicingPage() {
  const formRef = useRef<HTMLDivElement>(null);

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
    additionalEquipment: "No",
    name: "",
    phone: "",
    email: "",
    location: null as LocationData | null,
    agreed: false
  });

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.agreed) return;
    setStatus("loading");

    const message = `
      REQ TYPE: Standard Equipment Servicing
      PROPERTY: ${formData.propertyType}
      EQUIPMENT: ${formData.equipmentType} (${formData.brand} - ${formData.model})
      CAPACITY: ${formData.capacity}
      AGE: ${formData.age}
      LAST SERVICE: ${formData.lastService}
      ISSUES: ${formData.issues}
      ADDITIONAL EQUIP: ${formData.additionalEquipment}
      WINDOW: ${formData.serviceWindow}
      LOCATION: ${formData.location?.address || "Not provided"}
      AGREED TO TERMS: Yes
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

      if (res.ok) {
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch (err) {
      console.error("Submission failed:", err);
      setStatus("error");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      
      {/* WARNING BAR */}
      <div className="bg-yellow-500 text-black text-center py-2 text-xs font-bold border-b border-yellow-600">
        VAULT MODE: This is a RESTORED historical page for reference only.
      </div>

      {/* 1. HERO HEADER */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden bg-slate-900 pt-32 pb-32">
        <Image src="/images/schedmaint.webp" alt="Equipment Servicing" fill className="object-cover opacity-40" priority />
        <div className="absolute inset-0 bg-linear-to-t from-slate-900 via-slate-900/60 to-transparent" />
        
        <div className="relative z-10 text-center text-white px-6 max-w-4xl mx-auto">
          <span className="inline-block py-1.5 px-4 rounded-full bg-green-600/20 border border-green-500/30 text-green-300 text-sm font-bold tracking-widest uppercase mb-6 backdrop-blur-md">
            Standard Servicing • Professional Maintenance
          </span>
          <h1 className="text-4xl md:text-7xl font-bold mb-6 leading-tight">Professional Equipment Servicing</h1>
          
          <p className="text-xl text-slate-200 font-light mb-8 leading-relaxed">
            Regular maintenance for your equipment to ensure optimal performance and longevity.
          </p>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <button 
              onClick={scrollToForm}
              className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-full transition-all shadow-[0_0_20px_rgba(22,163,74,0.5)] hover:shadow-[0_0_30px_rgba(22,163,74,0.7)] flex items-center gap-2"
            >
              <Wrench className="w-5 h-5" /> Request Quote
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-6 -mt-12 relative z-20 grid lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Info */}
        <div className="lg:col-span-5 space-y-8 pt-4">
          <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              💳 Our Servicing Rates
            </h3>
            <div className="p-4 bg-green-50 rounded-lg border border-green-100">
              <span className="block font-bold text-green-900 text-lg">GHS 350</span>
              <span className="text-green-700">Standard Call-Out Fee (Applied to all requests)</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Booking Form (7 cols) */}
        <div className="lg:col-span-7" ref={formRef}>
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 p-6 text-white border-b border-slate-800">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Wrench className="w-6 h-6 text-green-500" /> Request Standard Servicing
              </h2>
              <p className="text-slate-400 text-sm mt-1">Provide equipment details for an accurate quote.</p>
            </div>

            {status === "success" ? (
              <div className="p-12 text-center h-[600px] flex flex-col items-center justify-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Request Received!</h3>
                <button onClick={() => window.location.reload()} className="px-6 py-3 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition">Submit Another</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-8 space-y-8 bg-white">
                
                <div className="grid md:grid-cols-2 gap-6">
                  <InputSelect 
                    label="1. Property type" 
                    name="propertyType" 
                    value={formData.propertyType} 
                    onChange={handleChange} 
                    options={["Private House", "Apartment", "Office", "Other"]} 
                  />
                  <InputSelect 
                    label="2. Equipment Type" 
                    name="equipmentType" 
                    value={formData.equipmentType} 
                    onChange={handleChange} 
                    options={["Generator", "Air Conditioner", "Pump", "Other"]} 
                  />
                </div>

                <InputSelect 
                  label="3. Preferred Window" 
                  name="serviceWindow" 
                  value={formData.serviceWindow} 
                  onChange={handleChange} 
                  options={["Monday-Friday, 08:00–12:00", "Monday-Friday, 12:00–16:00", "Flexible"]} 
                />

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-6 shadow-sm">
                  <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider border-b border-slate-200 pb-2">Equipment Details</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <InputField label="4. Brand" name="brand" value={formData.brand} onChange={handleChange} />
                    <InputField label="5. Model" name="model" value={formData.model} onChange={handleChange} />
                  </div>
                  <InputField label="6. Last Service Date" name="lastService" value={formData.lastService} onChange={handleChange} />
                  <div className="w-full">
                    <label className="block font-bold text-slate-700 mb-2 uppercase tracking-wide text-xs">7. Issues</label>
                    <textarea name="issues" rows={3} className="w-full p-4 rounded-xl border-2 border-slate-200 bg-slate-100 text-slate-900" onChange={handleChange} />
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider border-b border-slate-200 pb-2">Personal Details</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <InputField label="8. Your name" name="name" value={formData.name} onChange={handleChange} required />
                    <InputField label="9. Phone" name="phone" value={formData.phone} onChange={handleChange} required />
                  </div>
                  <LocationPicker value={formData.location} onChange={(loc) => setFormData({ ...formData, location: loc })} required />
                </div>

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-sm text-slate-700 space-y-3 shadow-inner">
                  <label className="flex items-center gap-3 mt-4 pt-4 cursor-pointer p-2 select-none">
                    <input type="checkbox" name="agreed" className="w-6 h-6 text-green-600 rounded border-gray-300 cursor-pointer" required onChange={(e) => setFormData({...formData, agreed: e.target.checked})} />
                    <span className="font-bold text-slate-900 text-base">I Agree to Terms</span>
                  </label>
                </div>

                <div className="space-y-4 pt-2">
                  <button type="submit" disabled={status === "loading" || !formData.agreed} className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all text-lg">
                    {status === "loading" ? <Loader2 className="animate-spin" /> : "Pay GHS 350 Call-Out Fee"}
                  </button>
                </div>

              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InputField({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <div className="w-full">
      <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">{label}</label>
      <input {...props} className="w-full p-4 rounded-xl border-2 border-slate-200 bg-slate-100 text-slate-900" />
    </div>
  );
}

function InputSelect({ label, options, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: string[] }) {
  return (
    <div className="w-full">
      <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">{label}</label>
      <div className="relative">
        <select {...props} className="w-full p-4 rounded-xl border-2 border-slate-200 bg-slate-100 text-slate-900 appearance-none cursor-pointer">
          <option value="">Select...</option>
          {options.map((opt: string) => <option key={opt}>{opt}</option>)}
        </select>
      </div>
    </div>
  );
}
