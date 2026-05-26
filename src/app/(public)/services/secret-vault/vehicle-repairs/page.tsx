"use client";

import { useState, useRef } from "react";
import {
  Loader2,
  Car,
  MessageCircle,
  CheckCircle2,
  Wrench,
  Gauge,
  User,
  Phone,
  Mail,
  AlertTriangle,
  Copy,
  Truck,
} from "lucide-react";
import Image from "next/image";
import { LocationPicker, type LocationData } from "@/components/location/LocationPicker";
import { DatePicker } from "@/components/ui/date-picker";

const SERVICE_TYPES = [
  { value: "A1", label: "A1 – Minor Service", desc: "Oil change, filters, basic checks" },
  { value: "A2", label: "A2 – Intermediate Service", desc: "A1 + brakes, belts, fluids" },
  { value: "B1", label: "B1 – Major Service", desc: "Full system inspection & overhaul" },
  { value: "B2", label: "B2 – Complete Service", desc: "B1 + timing belt, transmission" },
  { value: "Repairs", label: "Repairs", desc: "Specific fault or breakdown repair" },
  { value: "Diagnostics", label: "Diagnostics", desc: "Computer scan & fault analysis" },
];

// Booking options
const BOOKING_OPTIONS = [
  { value: "dropoff", label: "I will drop off my vehicle", icon: Car, desc: "Bring your vehicle to our workshop" },
  { value: "callout", label: "Home Call / Roadside Recovery", icon: Truck, desc: "We come to your location" },
];

export default function LegacyVehicleRepairsPage() {
  const formRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    whatsappNumber: "",
    email: "",
    location: null as LocationData | null,
    vehicleMake: "",
    vehicleModel: "",
    regNumber: "",
    odometer: "",
    serviceType: "",
    description: "",
    preferredDate: "",
    bookingOption: "dropoff" as "dropoff" | "callout",
    agreed: false,
  });

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [formLoadedAt] = useState(() => Date.now());

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const generateWhatsAppLink = (id?: string) => {
    const baseUrl = "https://wa.me/233551010108";
    const text = `${id ? `*[JOB ID: ${id}]*\n` : ""}Hi Raymond Gray, I'd like to book a Vehicle Service:
    
*Customer:* ${formData.fullName}
*WhatsApp:* ${formData.whatsappNumber}
*Vehicle:* ${formData.vehicleMake} ${formData.vehicleModel} (${formData.regNumber})
*Service:* ${formData.serviceType}
*Option:* ${formData.bookingOption === "callout" ? "Home Call / Recovery" : "Workshop Drop-off"}
*Location:* ${formData.bookingOption === "callout" ? formData.location?.address || "Selected on map" : "N/A"}
*Description:* ${formData.description}
*Preferred:* ${formData.preferredDate || "Not specified"}`;

    return `${baseUrl}?text=${encodeURIComponent(text)}`;
  };

  const handleSubmit = async (e: React.FormEvent, viaWhatsApp = false) => {
    if (e) e.preventDefault();
    if (!formData.agreed) return;
    setStatus("loading");

    try {
      const res = await fetch("/api/vehicle-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          bookingOption: formData.bookingOption,
          location: formData.bookingOption === "callout" ? formData.location?.address || "" : "",
          latitude: formData.bookingOption === "callout" ? formData.location?.latitude : null,
          longitude: formData.bookingOption === "callout" ? formData.location?.longitude : null,
          formLoadedAt,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setJobId(data.jobId);
        setStatus("success");
        setErrorMessage(null);
        
        if (viaWhatsApp) {
          window.open(generateWhatsAppLink(data.jobId), "_blank");
        }
      } else {
        console.error("Booking error details:", data);
        setErrorMessage(data.message || data.error || "Internal Server Error");
        setStatus("error");
      }
    } catch (err: unknown) {
      console.error("Submission failed:", err);
      setErrorMessage(err instanceof Error ? err.message : "Network Error");
      setStatus("error");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const value =
      e.target.type === "checkbox"
        ? (e.target as HTMLInputElement).checked
        : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const copyJobId = () => {
    if (jobId) {
      navigator.clipboard.writeText(jobId);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      {/* WARNING BAR */}
      <div className="bg-yellow-500 text-black text-center py-2 text-xs font-bold border-b border-yellow-600">
        VAULT MODE: This is a RESTORED historical page for reference only.
      </div>

      {/* HERO */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden bg-slate-900 pt-32 pb-32">
        <Image
          src="/images/hero-home.webp"
          alt="Vehicle Repairs"
          fill
          className="object-cover opacity-30"
          priority
        />
        <div className="absolute inset-0 bg-linear-to-t from-slate-900 via-slate-900/70 to-transparent" />

        <div className="relative z-10 text-center text-white px-6 max-w-4xl mx-auto">
          <span className="inline-block py-1.5 px-4 rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-300 text-sm font-bold tracking-widest uppercase mb-6 backdrop-blur-md">
            Vehicle Repairs & Servicing
          </span>
          <h1 className="text-4xl md:text-7xl font-bold mb-6 leading-tight">
            Professional Vehicle Repairs & Servicing
          </h1>

          <p className="text-xl text-slate-200 font-light mb-8 leading-relaxed max-w-2xl mx-auto">
            From routine servicing to complex diagnostics. Book online or via
            WhatsApp — we&apos;ll handle the rest.
          </p>

          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <button
              onClick={scrollToForm}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full transition-all shadow-[0_0_20px_rgba(37,99,235,0.5)] hover:shadow-[0_0_30px_rgba(37,99,235,0.7)] flex items-center gap-2"
            >
              <Car className="w-5 h-5" /> Book a Service
            </button>

            <button
              onClick={(e) => handleSubmit(e, true)}
              disabled={status === "loading"}
              className="inline-flex items-center gap-2 bg-slate-800/80 px-6 py-4 rounded-full border border-slate-700 shadow-xl backdrop-blur-sm hover:bg-slate-700/80 transition font-bold text-white disabled:opacity-50"
            >
              <MessageCircle className="w-5 h-5 text-green-400" /> {status === "loading" ? "Saving..." : "Book via WhatsApp"}
            </button>
          </div>
        </div>
      </section>

      {/* CONTENT GRID */}
      <div className="max-w-7xl mx-auto px-6 -mt-12 relative z-20 grid lg:grid-cols-12 gap-8">
        {/* LEFT: Service Packages & Info */}
        <div className="lg:col-span-5 space-y-8 pt-4">
          {/* Package Cards */}
          <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200">
            <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              🛠️ Service Packages
            </h3>
            <div className="space-y-3">
              {SERVICE_TYPES.map((s) => (
                <div
                  key={s.value}
                  className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 transition"
                >
                  <span className="inline-block bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-1 rounded mt-0.5">
                    {s.value}
                  </span>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{s.label}</p>
                    <p className="text-xs text-slate-500">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* How It Works */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-4">📋 How It Works</h3>
            <ol className="space-y-3 text-sm text-slate-600 list-decimal pl-4">
              <li>
                <span className="font-bold text-slate-800">Submit your booking</span>{" "}
                — fill in the form or WhatsApp us
              </li>
              <li>
                <span className="font-bold text-slate-800">Receive your Job ID</span>{" "}
                — e.g. <code className="bg-slate-100 px-1.5 py-0.5 rounded text-blue-700 font-mono text-xs">RGV-00123</code>
              </li>
              <li>
                <span className="font-bold text-slate-800">We confirm & quote</span>{" "}
                — within 1 working day
              </li>
              <li>
                <span className="font-bold text-slate-800">Approve & schedule</span>{" "}
                — pick a date that works
              </li>
              <li>
                <span className="font-bold text-slate-800">Track your job</span> —
                real-time updates via WhatsApp
              </li>
            </ol>
          </div>

          {/* Important Notes */}
          <div className="bg-amber-50 p-6 rounded-xl border border-amber-200">
            <h4 className="font-bold text-amber-900 mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Important Notes
            </h4>
            <ul className="space-y-2 text-xs text-amber-800 list-disc pl-4">
              <li>Quotes are valid for 7 days</li>
              <li>Parts pricing may vary based on availability</li>
              <li>Major repairs require in-person assessment</li>
              <li>Emergency breakdowns: call directly for priority response</li>
            </ul>
          </div>
        </div>

        {/* RIGHT: Booking Form */}
        <div className="lg:col-span-7" ref={formRef}>
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 p-6 text-white border-b border-slate-800">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Car className="w-6 h-6 text-blue-400" /> Vehicle Repairs Booking
              </h2>
              <p className="text-slate-400 text-sm mt-1">
                Fill in your details for a fast, accurate quote.
              </p>
            </div>

            {status === "success" && jobId ? (
              <div className="p-12 text-center flex flex-col items-center justify-center min-h-[500px]">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">
                  Booking Received!
                </h3>
                <p className="text-slate-600 mb-6">
                  We&apos;ll confirm your booking via WhatsApp within 1 working day.
                </p>

                <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-6 mb-8 w-full max-w-sm">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                    Your Job ID
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-3xl font-mono font-bold text-blue-700">
                      {jobId}
                    </span>
                    <button
                      onClick={copyJobId}
                      className="p-2 hover:bg-slate-200 rounded-lg transition"
                      title="Copy Job ID"
                    >
                      <Copy className="w-5 h-5 text-slate-500" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Save this — use it to follow up on your booking
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
                  <button
                    onClick={() => window.location.reload()}
                    className="flex-1 px-6 py-3 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition"
                  >
                    Book Another
                  </button>
                  <a
                    href={`https://wa.me/233551010108?text=${encodeURIComponent("Hi, my Job ID is " + jobId + ". I'd like to follow up on my vehicle booking.")}`}
                    target="_blank"
                    className="flex-1 px-6 py-3 border-2 border-green-600 text-green-700 font-bold rounded-lg hover:bg-green-50 transition flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" /> WhatsApp Us
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-8 space-y-8 bg-white">
                {/* Hidden honeypot */}
                <input
                  type="text"
                  name="honeypot"
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                {/* VEHICLE DETAILS */}
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-6 shadow-sm">
                  <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider border-b border-slate-200 pb-2 flex items-center gap-2">
                    <Car className="w-4 h-4 text-blue-600" /> Vehicle Details
                  </h3>

                  <div className="grid md:grid-cols-2 gap-6">
                    <InputField
                      label="Vehicle Make"
                      name="vehicleMake"
                      value={formData.vehicleMake}
                      onChange={handleChange}
                      placeholder="e.g. Toyota, Honda, BMW"
                      icon={<Car className="w-4 h-4" />}
                      required
                    />
                    <InputField
                      label="Vehicle Model"
                      name="vehicleModel"
                      value={formData.vehicleModel}
                      onChange={handleChange}
                      placeholder="e.g. Corolla, Civic, X5"
                      icon={<Car className="w-4 h-4" />}
                      required
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <InputField
                      label="Registration Number"
                      name="regNumber"
                      value={formData.regNumber}
                      onChange={handleChange}
                      placeholder="e.g. GR-1234-22"
                      icon={<Wrench className="w-4 h-4" />}
                      required
                    />
                    <InputField
                      label="Odometer Reading"
                      name="odometer"
                      value={formData.odometer}
                      onChange={handleChange}
                      placeholder="e.g. 45,000 km"
                      icon={<Gauge className="w-4 h-4" />}
                    />
                  </div>
                </div>

                {/* SERVICE TYPE */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">
                    Service Type
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {SERVICE_TYPES.map((s) => (
                      <label
                        key={s.value}
                        className={`cursor-pointer rounded-xl border-2 p-4 text-center transition-all hover:shadow-md select-none ${
                          formData.serviceType === s.value
                            ? "border-blue-500 bg-blue-50 shadow-md"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="serviceType"
                          value={s.value}
                          checked={formData.serviceType === s.value}
                          onChange={handleChange}
                          className="sr-only"
                          required
                        />
                        <span
                          className={`text-sm font-bold block ${
                            formData.serviceType === s.value
                              ? "text-blue-700"
                              : "text-slate-700"
                          }`}
                        >
                          {s.value}
                        </span>
                        <span className="text-xs text-slate-500 block mt-0.5">
                          {s.desc}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* ISSUE DESCRIPTION */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">
                    Describe the Issue / Request
                  </label>
                  <textarea
                    name="description"
                    rows={4}
                    className="w-full p-4 rounded-xl border-2 border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 outline-none transition-all text-slate-900 font-medium resize-none shadow-sm hover:border-slate-300"
                    placeholder="Describe any issues, noises, warning lights, or what service you need..."
                    value={formData.description}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* BOOKING OPTIONS */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">
                    How would you like to book?
                  </label>
                  <div className="grid md:grid-cols-2 gap-4">
                    {BOOKING_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      return (
                        <label
                          key={option.value}
                          className={`cursor-pointer rounded-xl border-2 p-4 transition-all select-none ${
                            formData.bookingOption === option.value
                              ? "border-blue-500 bg-blue-50 shadow-md"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <input
                            type="radio"
                            name="bookingOption"
                            value={option.value}
                            checked={formData.bookingOption === option.value}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                bookingOption: e.target.value as "dropoff" | "callout",
                              })
                            }
                            className="sr-only"
                          />
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                                formData.bookingOption === option.value
                                  ? "bg-blue-100 text-blue-600"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <span
                                className={`text-sm font-bold block ${
                                  formData.bookingOption === option.value
                                    ? "text-blue-700"
                                    : "text-slate-700"
                                }`}
                              >
                                {option.label}
                              </span>
                              <span className="text-xs text-slate-500 block mt-0.5">
                                {option.desc}
                              </span>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* CONDITIONAL LOCATION - Only show for callout */}
                {formData.bookingOption === "callout" && (
                  <div className="bg-amber-50 p-6 rounded-xl border border-amber-200 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                        <Truck className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-amber-900">Home Call / Roadside Recovery</h4>
                        <p className="text-xs text-amber-700 mt-1">
                          Our technician will come to your location. The servicing may be done at the breakdown location 
                          of the vehicle, or the vehicle will be towed and worked on at our workshop.
                        </p>
                      </div>
                    </div>
                    <LocationPicker
                      value={formData.location}
                      onChange={(loc) => setFormData({ ...formData, location: loc })}
                      required
                    />
                  </div>
                )}

                {/* PREFERRED DATE */}
                <DatePicker
                  value={formData.preferredDate}
                  onChange={(value) => setFormData({ ...formData, preferredDate: value })}
                  label="Preferred Date/Time"
                />

                {/* PERSONAL DETAILS */}
                <div className="space-y-6">
                  <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider border-b border-slate-200 pb-2 flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-600" /> Your Details
                  </h3>

                  <div className="grid md:grid-cols-2 gap-6">
                    <InputField
                      label="Full Name"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Your full name"
                      icon={<User className="w-4 h-4" />}
                      required
                    />
                    <InputField
                      label="WhatsApp Number"
                      name="whatsappNumber"
                      value={formData.whatsappNumber}
                      onChange={handleChange}
                      placeholder="+233..."
                      icon={<Phone className="w-4 h-4" />}
                      required
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <InputField
                      label="Email (Optional)"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="name@example.com"
                      icon={<Mail className="w-4 h-4" />}
                    />
                  </div>
                </div>

                {/* AGREEMENT */}
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-sm text-slate-700 space-y-3 shadow-inner">
                  <p className="font-bold text-slate-900 border-b border-slate-200 pb-2">
                    I understand and agree that:
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-xs md:text-sm text-slate-600 leading-relaxed">
                    <li>
                      A detailed quote will be provided before any work begins
                    </li>
                    <li>
                      Parts and labour will be itemised in the quote
                    </li>
                    <li>
                      Work only proceeds after my written or WhatsApp approval
                    </li>
                    <li>
                      Diagnostics fees apply if no repair is authorised
                    </li>
                  </ul>
                  <label className="flex items-center gap-3 mt-4 pt-4 border-t border-slate-200 cursor-pointer p-2 hover:bg-white rounded-lg transition select-none">
                    <input
                      type="checkbox"
                      name="agreed"
                      className="w-6 h-6 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      required
                      onChange={(e) =>
                        setFormData({ ...formData, agreed: e.target.checked })
                      }
                    />
                    <span className="font-bold text-slate-900 text-base">
                      I Agree to Terms
                    </span>
                  </label>
                </div>

                {/* ACTIONS */}
                <div className="space-y-4 pt-2">
                  {status === "error" && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm font-medium border border-red-100 flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        Something went wrong.
                      </div>
                      {errorMessage && (
                        <p className="text-xs opacity-80 pl-6">
                          Details: {errorMessage}
                        </p>
                      )}
                      <p className="text-xs pl-6">Please try again or WhatsApp us directly.</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading" || !formData.agreed}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 text-lg"
                  >
                    {status === "loading" ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      "Submit Booking Request"
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleSubmit(e, true)}
                    disabled={status === "loading" || !formData.agreed}
                    className="w-full py-3 border-2 border-green-600 text-green-700 font-bold rounded-xl transition-all flex items-center justify-center gap-2 hover:bg-green-50 disabled:opacity-50"
                  >
                    <MessageCircle className="w-5 h-5" /> {status === "loading" ? "Processing..." : "Book via WhatsApp Instead"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="max-w-6xl mx-auto px-6 mt-16 text-center text-slate-500 text-sm border-t border-slate-200 pt-8">
        <p className="mb-2 font-bold text-slate-700">
          Vehicle Repairs Inquiries: +233 551010108 or Email
          vehiclerepairs@raymond-gray.org
        </p>
        <p>© 2026 Raymond Gray – Professional Vehicle Repairs & Servicing</p>
      </div>
    </div>
  );
}

// --- HELPER COMPONENT ---

function InputField({
  label,
  icon,
  ...props
}: {
  label: string;
  icon?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="w-full">
      <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}
        <input
          {...props}
          className={`w-full ${
            icon ? "pl-11" : "pl-4"
          } pr-4 py-3.5 rounded-xl border-2 border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 outline-none transition-all text-slate-900 font-medium placeholder:text-slate-400 shadow-sm hover:border-slate-300`}
        />
      </div>
    </div>
  );
}
