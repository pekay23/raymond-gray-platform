"use client";

import { useState, useEffect } from "react";
import { useForm, useFieldArray, SubmitHandler } from "react-hook-form";
import { useRouter } from "next/navigation";
import { 
  Plus, Trash2, Save, Loader2, Users, Building, Calendar, 
  CheckCircle, Clock, ShieldCheck, PenTool,
  ArrowLeft, Zap, ShieldAlert, Check, Activity
} from "lucide-react";
import Link from "next/link";

type FormValues = {
    meetingDate: string;
    contactPerson: string;
    meetingLocation: string;
    platform?: string;
    rgAttendees: string[];
    opportunityType: string;
    sitesDiscussed: number;
    clientObjectives: string;
    painPoints: string;
    clientEmail?: string;
    portfolioSnapshot: {
        siteName: string;
        locationType: string;
        units: string;
        occupancy: string;
        handoverDate: string;
        notes: string;
    }[];
    handoverDocsAvailable: boolean;
    dlpPeriod: string;
    keyOEMWarranties: string;
    snagListKnown: boolean;
    asBuiltDrawings: boolean;
    complianceReqs: string;
    servicesRequired: string[];
    otherServices: string;
    responseTimes: string;
    reportingFrequency: string;
    requiredKPIs: string;
    approvalThresholds: string;
    communicationChannels: string;
    preferredModel: string;
    budgetConstraints: string;
    contractTerm: string;
    startDate: string;
    decisionTimeline: string;
    nextSteps: {
        action: string;
        owner: string;
        dueDate: string;
        status: string;
    }[];
    additionalNotes: string;
    preparedBy: string;
    signature: string;
};



export default function DiscoveryFormPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [availableTechs, setAvailableTechs] = useState<{ id: string; name: string }[]>([]);

    useEffect(() => {
        const fetchTechs = async () => {
            try {
                const res = await fetch("/api/admin/technicians");
                if (res.ok) {
                    const data = await res.json();
                    setAvailableTechs(data);
                }
            } catch { }
        };
        fetchTechs();
    }, []);

    const {
        register,
        control,
        handleSubmit,
        watch,
        setValue,
    } = useForm<FormValues>({
        defaultValues: {
            meetingDate: new Date().toISOString().split("T")[0],
            sitesDiscussed: 1,
            portfolioSnapshot: [{ siteName: "", locationType: "", units: "", occupancy: "", handoverDate: "", notes: "" }],
            nextSteps: [{ action: "", owner: "", dueDate: "", status: "Pending" }],
            servicesRequired: [],
            rgAttendees: [],
            handoverDocsAvailable: false,
            snagListKnown: false,
            asBuiltDrawings: false,
        },
    });

    const { fields: portfolioFields, append: appendPortfolio, remove: removePortfolio } = useFieldArray({
        control,
        name: "portfolioSnapshot",
    });

    const { fields: stepFields, append: appendStep, remove: removeStep } = useFieldArray({
        control,
        name: "nextSteps",
    });

    const servicesRequired = watch("servicesRequired");
    const rgAttendees = watch("rgAttendees");

    const handleCheckboxChange = (field: "servicesRequired" | "rgAttendees", value: string, checked: boolean) => {
        const current = watch(field);
        if (checked) {
            setValue(field, [...current, value]);
        } else {
            setValue(field, current.filter((v) => v !== value));
        }
    };

    const onSubmit: SubmitHandler<FormValues> = async (data) => {
        setIsSubmitting(true);
        setError(null);
        try {
            const res = await fetch("/api/discovery", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Intelligence submission failed");
            router.push("/admin/discovery");
            router.refresh();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : String(err));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-[1440px] px-6 lg:px-12 mx-auto pb-32">
            
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-end gap-6">
              <div className="space-y-4">
                <Link href="/admin/discovery" className="inline-flex items-center gap-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:text-primary transition-colors group">
                  <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" /> Return to Discovery Reports
                </Link>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="bg-primary text-primary-foreground text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-xl shadow-primary/10">
                      Standard Template
                    </span>
                    <span className="text-muted-foreground font-bold text-xs uppercase tracking-tighter opacity-50">Property & Facilities Management</span>
                  </div>
                  <h1 className="text-3xl font-extrabold text-foreground tracking-tight leading-none mb-4">Initial Meeting Checklist & Discovery Form</h1>
                  <p className="text-muted-foreground text-xs leading-relaxed max-w-3xl border-l-2 border-primary/20 pl-4 py-1">
                    <span className="font-black text-foreground uppercase tracking-widest text-[9px] mr-2">Purpose:</span>
                    This form is used at every initial meeting to capture consistent, complete information and client feedback. Complete all sections where applicable. Use the 'Additional Notes' box at the end for anything not covered.
                  </p>
                </div>
              </div>
            </div>

            {error && (
                <div className="bg-destructive/10 text-destructive border border-destructive/20 p-5 rounded-2xl flex items-center gap-4 animate-in shake duration-300">
                    <ShieldAlert className="w-6 h-6 shrink-0" />
                    <p className="text-sm font-black uppercase tracking-widest">Initialization Error: {error}</p>
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-12">
                
                {/* 1. Meeting Details */}
                <FormSection icon={<Calendar className="text-primary" />} title="1) Meeting Details">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <InputGroup label="Meeting Date" type="date" {...register("meetingDate", { required: true })} />
                        <InputGroup label="Meeting Time" type="time" {...register("platform")} /> 
                        <InputGroup label="Client / Organization" placeholder="Enter Client / Organization Name" {...register("contactPerson", { required: true })} />
                        <InputGroup label="Contact Person" placeholder="Primary Contact Name" {...register("preparedBy")} />
                        <InputGroup label="Meeting Location / Platform" placeholder="e.g. On-Site Physical / Microsoft Teams" {...register("meetingLocation")} />
                        <div className="space-y-2.5">
                            <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">RG Attendees</label>
                            <div className="bg-card/50 border border-border rounded-2xl p-4 min-h-[54px] flex flex-wrap gap-2">
                                {rgAttendees.map(name => (
                                    <span key={name} className="bg-primary/10 text-primary text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-widest border border-primary/20">{name}</span>
                                ))}
                                {rgAttendees.length === 0 && <span className="text-muted-foreground/40 text-[10px] font-bold uppercase italic">Select from team list below...</span>}
                            </div>
                        </div>

                        <div className="col-span-full space-y-4">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">RG Team Members</label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 bg-muted/20 p-6 rounded-3xl border border-border/50 shadow-inner">
                                {availableTechs.map((tech) => (
                                    <label key={tech.id} className="flex items-center gap-3 cursor-pointer group p-2 hover:bg-background rounded-xl transition-all">
                                        <div className="relative flex items-center justify-center">
                                          <input
                                              type="checkbox"
                                              value={tech.name}
                                              checked={rgAttendees.includes(tech.name)}
                                              onChange={(e) => handleCheckboxChange("rgAttendees", tech.name, e.target.checked)}
                                              className="peer sr-only"
                                          />
                                          <div className="w-5 h-5 border-2 border-border rounded-lg peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center">
                                            <Check className="w-3 h-3 text-primary-foreground opacity-0 peer-checked:opacity-100 scale-50 peer-checked:scale-100 transition-all" />
                                          </div>
                                        </div>
                                        <span className="text-xs font-bold text-muted-foreground group-hover:text-foreground transition-colors tracking-tight">{tech.name}</span>
                                    </label>
                                ))}
                                {availableTechs.length === 0 && <p className="text-[10px] text-muted-foreground italic font-bold uppercase tracking-widest opacity-40">Loading Team Assets...</p>}
                            </div>
                        </div>

                        <div className="col-span-full space-y-4 pt-4">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Opportunity Type</label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {["New Client", "Referral", "Existing Client", "Expansion"].map((type) => (
                                    <label key={type} className="relative group cursor-pointer">
                                        <input type="radio" value={type} {...register("opportunityType")} className="peer sr-only" />
                                        <div className="flex items-center justify-center gap-3 bg-card p-5 rounded-2xl border border-border peer-checked:border-primary peer-checked:bg-primary/5 transition-all shadow-sm">
                                            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground peer-checked:text-primary">{type}</span>
                                        </div>
                                        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary opacity-0 peer-checked:opacity-100 scale-0 peer-checked:scale-100 transition-all"></div>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <InputGroup label="Sites Discussed (#)" placeholder="e.g. 5" {...register("sitesDiscussed")} />
                    </div>
                </FormSection>

                {/* 2. Objectives */}
                <FormSection icon={<Users className="text-primary" />} title="2) Client Objective & Summary of Request">
                    <div className="space-y-8">
                        <TextAreaGroup label="What does the client want to achieve?" placeholder="Outline the primary goals and requirements..." {...register("clientObjectives")} />
                        <TextAreaGroup label="Key challenges / pain points mentioned" placeholder="Identify current challenges or frustrations..." {...register("painPoints")} />
                    </div>
                </FormSection>

                {/* 3. Portfolio */}
                <FormSection icon={<Building className="text-primary" />} title="3) Portfolio Snapshot (complete one row per facility/site)">
                    <div className="space-y-8">
                        {portfolioFields.map((field, index) => (
                            <div key={field.id} className="relative bg-card p-10 rounded-[2.5rem] border border-border/50 shadow-xl group/asset animate-in slide-in-from-bottom-6 duration-500">
                                <div className="absolute top-8 right-8">
                                    <button
                                        type="button"
                                        onClick={() => removePortfolio(index)}
                                        className="p-3 bg-destructive/10 text-destructive rounded-2xl hover:bg-destructive hover:text-destructive-foreground transition-all shadow-lg active:scale-95"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                                
                                <div className="mb-8 flex items-center gap-4">
                                  <div className="w-10 h-10 bg-foreground text-background rounded-xl flex items-center justify-center font-black text-xs shadow-lg">
                                    {index + 1}
                                  </div>
                                  <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">Site {index + 1}</h4>
                                </div>
 
                                <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-6">
                                    <InputGroup label="Site Name" placeholder="e.g. Osu Office" {...register(`portfolioSnapshot.${index}.siteName`)} />
                                    <InputGroup label="Location" placeholder="e.g. Accra" {...register(`portfolioSnapshot.${index}.locationType`)} />
                                    <InputGroup label="Type (Res/Com/Mixed)" placeholder="e.g. Com" {...register(`portfolioSnapshot.${index}.units`)} />
                                    <InputGroup label="Units/Size" placeholder="e.g. 150/10k sqm" {...register(`portfolioSnapshot.${index}.units`)} />
                                    <InputGroup label="Occupancy (Y/N)" placeholder="Y" {...register(`portfolioSnapshot.${index}.occupancy`)} />
                                    <InputGroup label="Handover Date" type="date" {...register(`portfolioSnapshot.${index}.handoverDate`)} />
                                    <InputGroup label="Notes" placeholder="Extra info" {...register(`portfolioSnapshot.${index}.notes`)} />
                                </div>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={() => appendPortfolio({ siteName: "", locationType: "", units: "", occupancy: "", handoverDate: "", notes: "" })}
                            className="w-full py-10 bg-muted/10 border-4 border-dashed border-border rounded-[2.5rem] text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-4 group"
                        >
                            <div className="w-16 h-16 rounded-full border-4 border-dashed border-border group-hover:border-primary/50 flex items-center justify-center transition-all">
                              <Plus className="w-8 h-8 group-hover:scale-125 transition-transform" />
                            </div>
                            <span className="text-xs font-black uppercase tracking-[0.3em]">Add New Site</span>
                        </button>
                    </div>
                </FormSection>

                {/* 4. Handover */}
                <FormSection icon={<ShieldCheck className="text-primary" />} title="4) Handover, Warranties & Defects Liability (for newly completed facilities)">
                    <div className="grid md:grid-cols-2 gap-10 bg-card p-12 rounded-[2.5rem] border border-border/50 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                          <CheckCircle className="w-48 h-48" />
                        </div>
                        <div className="space-y-8 relative z-10">
                          <CheckboxSwitch label="Practical completion / handover documents available? (Y/N)" {...register("handoverDocsAvailable")} />
                          <InputGroup label="Defects Liability Period (DLP) start/end dates (if applicable)" placeholder="Enter dates..." {...register("dlpPeriod")} />
                          <TextAreaGroup label="Key OEM warranties & service providers (elevators, generators, HVAC, fire systems, pumps, etc.)" placeholder="List mission-critical vendors..." {...register("keyOEMWarranties")} />
                        </div>
                        <div className="space-y-8 relative z-10">
                          <CheckboxSwitch label="Snag list / outstanding defects currently known? (Y/N)" {...register("snagListKnown")} />
                          <CheckboxSwitch label="As-built drawings, O&M manuals, asset lists available? (Y/N)" {...register("asBuiltDrawings")} />
                          <TextAreaGroup label="Any government client requirements for reporting/compliance?" placeholder="Identify HSE / Regulatory overlays..." {...register("complianceReqs")} />
                        </div>
                    </div>
                </FormSection>

                {/* 5. Services */}
                <FormSection icon={<Zap className="text-primary" />} title="5) Services Required (tick all that apply)">
                    <div className="bg-card p-10 rounded-[2.5rem] border border-border/50 shadow-sm">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-6 ml-2 italic opacity-60">
                        Tip: If unsure, tick &quot;To be confirmed&quot; and capture details in Section 2 or Additional Notes.
                      </p>
                      <div className="grid md:grid-cols-2 gap-4">
                          {[
                            "Hard FM / Technical O&M (MEP systems)",
                            "Preventive Planned Maintenance (PPM) program setup & execution",
                            "Corrective maintenance / reactive response",
                            "Helpdesk & work order management (tickets, escalation, closure)",
                            "Vendor/contractor management & supervision",
                            "Soft services coordination (cleaning, waste, landscaping)",
                            "Security coordination / liaison (client-appointed or RG-managed)",
                            "Utilities monitoring & basic energy management (power, water)",
                            "Asset register creation/verification & lifecycle planning",
                            "Warranty/DLP coordination and snag closure tracking",
                            "Routine inspections, audits, and condition reporting",
                            "Service charge administration support / budget tracking (if applicable)",
                            "Tenant/user engagement & complaint handling (if applicable)",
                            "24/7 emergency response coordination (AOG-style incident readiness)",
                            "Compliance support (HSE, incident logs, basic fire safety routines)",
                            "Other (specify in Additional Notes)",
                            "To be confirmed after facility assessment"
                          ].map((service) => (
                              <label key={service} className="flex items-start gap-4 p-4 hover:bg-muted/30 rounded-3xl cursor-pointer transition-all border border-transparent hover:border-border group">
                                  <div className="relative flex items-center justify-center mt-1">
                                    <input
                                        type="checkbox"
                                        value={service}
                                        checked={servicesRequired.includes(service)}
                                        onChange={(e) => handleCheckboxChange("servicesRequired", service, e.target.checked)}
                                        className="peer sr-only"
                                    />
                                    <div className="w-6 h-6 border-2 border-border rounded-lg peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center">
                                      <Check className="w-4 h-4 text-primary-foreground opacity-0 peer-checked:opacity-100 scale-50 peer-checked:scale-100 transition-all" />
                                    </div>
                                  </div>
                                  <span className="text-sm font-bold text-muted-foreground group-hover:text-foreground transition-all leading-tight tracking-tight">{service}</span>
                              </label>
                          ))}
                      </div>
                    </div>
                </FormSection>

                {/* 6 & 7. KPIs & Commercials */}
                <div className="grid lg:grid-cols-2 gap-10">
                   <FormSection icon={<Activity className="text-primary" />} title="6) Service Levels, KPIs & Reporting Expectations">
                     <div className="bg-card p-10 rounded-[2.5rem] border border-border/50 shadow-sm space-y-8 h-full">
                        <InputGroup label="Target response times (urgent / normal)" placeholder="e.g. Critical: 2h | Normal: 24h" {...register("responseTimes")} />
                        <InputGroup label="Reporting frequency (weekly / monthly / quarterly)" placeholder="e.g. Monthly" {...register("reportingFrequency")} />
                        <TextAreaGroup label="Required KPIs (uptime, closure rate, tenant satisfaction, etc.)" {...register("requiredKPIs")} />
                        <TextAreaGroup label="Approval thresholds (spend limits, emergency spend rules)" {...register("approvalThresholds")} />
                        <InputGroup label="Preferred communication channels (email/WhatsApp/portal/helpdesk)" placeholder="e.g. Portal & WhatsApp" {...register("communicationChannels")} />
                      </div>
                   </FormSection>
 
                   <FormSection icon={<Building className="text-primary" />} title="7) Commercial & Contract Notes (initial view)">
                     <div className="bg-card p-10 rounded-[2.5rem] border border-border/50 shadow-sm space-y-8 h-full">
                        <InputGroup label="Preferred commercial model" placeholder="e.g. Fixed Fee" {...register("preferredModel")} />
                        <InputGroup label="Budget constraints / pricing expectations (if shared)" placeholder="Enter budget details..." {...register("budgetConstraints")} />
                        <InputGroup label="Contract term desired (e.g., 12 months, 24 months)" placeholder="e.g. 24 Months" {...register("contractTerm")} />
                        <InputGroup label="Start date / mobilization window" type="date" {...register("startDate")} />
                        <InputGroup label="Decision timeline and next approval gate" placeholder="e.g. 2 weeks" {...register("decisionTimeline")} />
                      </div>
                   </FormSection>
                </div>

                {/* 8. Next Steps */}
                <FormSection icon={<Clock className="text-primary" />} title="8) Agreed Next Steps (at end of the meeting)">
                    <div className="space-y-6">
                        {stepFields.map((field, index) => (
                            <div key={field.id} className="relative bg-card p-10 rounded-4xl border border-border/50 shadow-lg group overflow-hidden animate-in slide-in-from-right-8 duration-500">
                                <div className="absolute top-8 right-8">
                                    <button
                                        type="button"
                                        onClick={() => removeStep(index)}
                                        className="p-3 bg-destructive/10 text-destructive rounded-xl hover:bg-destructive hover:text-destructive-foreground transition-all shadow-md active:scale-95"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pr-12">
                                    <InputGroup label="Action" placeholder="e.g. Submit Formal Proposal" {...register(`nextSteps.${index}.action`)} />
                                    <InputGroup label="Owner" placeholder="e.g. Project Manager" {...register(`nextSteps.${index}.owner`)} />
                                    <InputGroup label="Due Date" type="date" {...register(`nextSteps.${index}.dueDate`)} />
                                    <InputGroup label="Status/Notes" placeholder="Pending / Active" {...register(`nextSteps.${index}.status`)} />
                                </div>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={() => appendStep({ action: "", owner: "", dueDate: "", status: "Pending" })}
                            className="w-full py-6 border-2 border-dashed border-border rounded-4xl text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-[0.3em]"
                        >
                            <Plus className="w-4 h-4" /> Add Next Step
                        </button>
                    </div>
                </FormSection>

                {/* SIGN-OFF */}
                {/* 9. Additional Notes */}
                <FormSection icon={<Plus className="text-primary" />} title="9) Additional Notes / Extra Relevant Information">
                    <TextAreaGroup label="Additional Notes" placeholder="Enter any extra relevant information..." {...register("additionalNotes")} />
                </FormSection>
 
                {/* SIGN-OFF */}
                <FormSection icon={<PenTool className="text-primary" />} title="Sign-off">
                    <div className="bg-card p-12 rounded-[2.5rem] border border-border/50 shadow-xl relative overflow-hidden space-y-10">
                        <div className="absolute top-0 right-0 p-12 opacity-[0.03] rotate-12">
                          <Zap className="w-64 h-64" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <InputGroup label="Prepared by (RG Team Member)" placeholder="Operator Name" {...register("preparedBy")} />
                            <InputGroup label="Role/Dept" placeholder="Enter Role / Department" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <InputGroup label="Signature" placeholder="Electronic Signature" {...register("signature")} />
                            <InputGroup label="Date" type="date" {...register("meetingDate")} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-border/30 pt-10">
                            <InputGroup label="Line Manager (Counter-sign)" placeholder="Manager Name" />
                            <InputGroup label="Signature/Date" placeholder="Manager Signature / Date" />
                        </div>
                    </div>
                </FormSection>

                {/* FLOATING ACTION DOCK */}
                <div className="fixed bottom-10 left-10 right-10 flex justify-center z-50 pointer-events-none">
                  <div className="pointer-events-auto">
                      <button
                          type="submit"
                          disabled={isSubmitting}
                          className="group relative flex items-center justify-center gap-4 px-12 py-5 bg-foreground text-background rounded-4xl shadow-[0_35px_60px_-15px_rgba(0,0,0,0.5)] transition-all hover:scale-105 active:scale-95 disabled:opacity-50 overflow-hidden"
                      >
                          <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-10 transition-opacity"></div>
                          {isSubmitting ? (
                              <>
                                  <Loader2 className="animate-spin w-6 h-6" />
                                  <span className="text-sm font-black uppercase tracking-[0.3em]">Saving Report...</span>
                              </>
                          ) : (
                              <>
                                  <Save className="w-6 h-6 fill-current" />
                                  <span className="text-sm font-black uppercase tracking-[0.3em]">Create Discovery Report</span>
                              </>
                          )}
                      </button>
                  </div>
                </div>
            </form>
            
            <p className="text-center text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-40 pt-10 max-w-2xl mx-auto leading-relaxed">
              Document Control: This form should be saved to the client folder with meeting date and client name 
              (e.g., {new Date().toISOString().split('T')[0].replace(/-/g, '-')}_CompanyLtd_InitialMeetingForm).
            </p>
        </div>
    );
}

// HELPER COMPONENTS
function FormSection({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
    return (
        <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
            <div className="flex items-center gap-6 mb-8 border-b border-border/50 pb-6 ml-2">
                <div className="w-14 h-14 bg-card rounded-2xl shadow-xl border border-border/30 flex items-center justify-center shrink-0">
                    {icon}
                </div>
                <h2 className="text-xl md:text-2xl font-black text-foreground uppercase tracking-[0.1em]">{title}</h2>
                <div className="h-px bg-border flex-1 ml-4 opacity-50"></div>
            </div>
            {children}
        </div>
    );
}

function InputGroup({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
    return (
        <div className="w-full space-y-2.5">
            <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">{label}</label>
            <input
                {...props}
                className="block w-full h-14 rounded-2xl border-border bg-card/50 shadow-inner focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-card text-foreground px-5 border transition-all text-sm font-bold tracking-tight"
            />
        </div>
    );
}

function CheckboxSwitch({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex items-center justify-between gap-6 p-5 bg-muted/20 rounded-2xl border border-border/50 cursor-pointer hover:bg-muted/40 transition-all group">
        <span className="text-xs font-black text-muted-foreground group-hover:text-foreground uppercase tracking-widest transition-colors leading-tight max-w-[70%]">{label}</span>
        <div className="relative inline-flex items-center group/sw">
            <input type="checkbox" {...props} className="sr-only peer" />
            <div className="w-14 h-8 bg-muted border-2 border-border rounded-full peer-checked:bg-primary/20 peer-checked:border-primary transition-all duration-300"></div>
            <div className="absolute left-1.5 top-1.5 w-5 h-5 bg-muted-foreground rounded-full peer-checked:translate-x-6 peer-checked:bg-primary transition-all duration-300 shadow-sm"></div>
        </div>
    </label>
  );
}

function TextAreaGroup({ label, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
    return (
        <div className="w-full space-y-2.5">
            <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">{label}</label>
            <textarea
                {...props}
                className="block w-full rounded-3xl border-border bg-card/50 shadow-inner focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-card text-foreground p-6 border transition-all min-h-[160px] text-sm font-medium leading-relaxed italic"
            />
        </div>
    );
}
