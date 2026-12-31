"use client";

import { useState, useEffect } from "react";
import { useForm, useFieldArray, SubmitHandler, Controller } from "react-hook-form";
import { useRouter } from "next/navigation";
import { 
  Trash2, Save, Loader2, Users, Building, Calendar, 
  Clock, ShieldCheck, PenTool,
  ArrowLeft, Zap, ShieldAlert, Activity,
  FileText, PlusCircle
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
    dlpStart: string;
    dlpEnd: string;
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
            dlpStart: "",
            dlpEnd: "",
            opportunityType: "New Client",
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
        // eslint-disable-next-line react-hooks/incompatible-library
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
        
        // Merge DLP Start and End into dlpPeriod
        const dlpPeriod = data.dlpStart && data.dlpEnd 
            ? `${data.dlpStart} to ${data.dlpEnd}` 
            : data.dlpStart || data.dlpEnd || "";
        
        const payload = {
            ...data,
            dlpPeriod
        };

        try {
            const res = await fetch("/api/discovery", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!res.ok) throw new Error("Submission failed");
            router.push("/admin/discovery");
            router.refresh();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : String(err));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-32 pt-6 px-4">
            
            {/* HEADER */}
            <div className="flex flex-col gap-6">
                <Link href="/admin/discovery" className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors group w-fit">
                  <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Discovery Reports
                </Link>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary" className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                                Standard Template
                            </Badge>
                            <span className="text-muted-foreground text-xs font-medium border-l pl-3 ml-1 border-border/60">
                                Property & Facilities Management
                            </span>
                        </div>
                        <h1 className="text-4xl font-bold tracking-tight text-foreground leading-tight">Initial Meeting Discovery</h1>
                        <CardDescription className="text-sm max-w-2xl leading-relaxed">
                            This form captures consistent, complete information and client feedback. Use the &apos;Additional Notes&apos; section for anything not covered during the session.
                        </CardDescription>
                    </div>
                </div>
            </div>

            {error && (
                <Card className="bg-destructive/5 border-destructive/20 animate-in shake duration-300">
                    <CardHeader className="flex flex-row items-center gap-4 py-4">
                        <ShieldAlert className="w-5 h-5 text-destructive" />
                        <CardTitle className="text-sm font-semibold text-destructive">Submission Error: {error}</CardTitle>
                    </CardHeader>
                </Card>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-16">
                
                {/* 1. Meeting Details */}
                <section className="space-y-8">
                    <SectionHeading icon={<Calendar className="w-5 h-5" />} title="Meeting Details" />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
                        <Field label="Meeting Date">
                            <Input type="date" className="cursor-pointer" {...register("meetingDate", { required: true })} />
                        </Field>
                        <Field label="Meeting Time">
                            <Input type="time" className="cursor-pointer" {...register("platform")} />
                        </Field>
                        <Field label="Client / Organization">
                            <Input placeholder="Client Name" {...register("contactPerson", { required: true })} />
                        </Field>
                        <Field label="Contact Person">
                            <Input placeholder="Primary Contact" {...register("preparedBy")} />
                        </Field>
                        <Field label="Location / Platform">
                            <Input placeholder="e.g. Teams / On-Site" {...register("meetingLocation")} />
                        </Field>
                        <Field label="Sites Discussed (#)">
                            <Input type="number" {...register("sitesDiscussed")} />
                        </Field>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-border/40">
                        <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">RG Attendees & Opportunity Type</Label>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-2">
                            <div className="space-y-4">
                                <Label className="text-[10px] uppercase tracking-wider font-semibold opacity-70">Team Selection</Label>
                                <div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg min-h-[48px] border border-border/40">
                                    {rgAttendees.map(name => (
                                        <Badge key={name} variant="outline" className="bg-background/80 border-primary/20 text-primary">
                                            {name}
                                        </Badge>
                                    ))}
                                    {rgAttendees.length === 0 && <span className="text-[10px] text-muted-foreground italic px-1">Select from team list...</span>}
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4 max-h-40 overflow-y-auto pr-2">
                                    {availableTechs.map((tech) => (
                                        <label key={tech.id} className="flex items-center gap-2.5 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors border border-transparent">
                                            <input
                                                type="checkbox"
                                                value={tech.name}
                                                checked={rgAttendees.includes(tech.name)}
                                                onChange={(e) => handleCheckboxChange("rgAttendees", tech.name, e.target.checked)}
                                                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                            />
                                            <span className="text-xs font-medium text-muted-foreground">{tech.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-4">
                                <Label className="text-[10px] uppercase tracking-wider font-semibold opacity-70">Opportunity Categorization</Label>
                                <Controller
                                    name="opportunityType"
                                    control={control}
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <SelectTrigger className="w-full h-12 bg-card border-border/60">
                                                <SelectValue placeholder="Select opportunity type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="New Client">New Client</SelectItem>
                                                <SelectItem value="Referral">Referral</SelectItem>
                                                <SelectItem value="Existing Client">Existing Client</SelectItem>
                                                <SelectItem value="Expansion">Expansion</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                                <CardDescription className="text-[10px] px-1">
                                    Identify the relationship context for this discovery meeting.
                                </CardDescription>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Objectives */}
                <section className="space-y-8">
                    <SectionHeading icon={<Users className="w-5 h-5" />} title="Client Objective & Pain Points" />
                    <div className="grid gap-10">
                        <Field label="What does the client want to achieve?">
                            <Textarea className="min-h-[120px] resize-none leading-relaxed" placeholder="Outline the primary goals and requirements..." {...register("clientObjectives")} />
                        </Field>
                        <Field label="Key challenges / pain points mentioned">
                            <Textarea className="min-h-[120px] resize-none leading-relaxed" placeholder="Identify current frustrations or obstacles..." {...register("painPoints")} />
                        </Field>
                    </div>
                </section>

                {/* 3. Portfolio Table */}
                <section className="space-y-8">
                    <div className="flex items-center justify-between border-b pb-4">
                        <SectionHeading icon={<Building className="w-5 h-5" />} title="Portfolio Snapshot" />
                        <Button 
                            type="button" 
                            variant="outline" 
                            size="sm" 
                            className="h-8 gap-1.5 font-bold"
                            onClick={() => appendPortfolio({ siteName: "", locationType: "", units: "", occupancy: "", handoverDate: "", notes: "" })}
                        >
                            <PlusCircle className="w-3.5 h-3.5" /> Add Site
                        </Button>
                    </div>
                    
                    <div className="rounded-xl border border-border shadow-sm overflow-hidden overflow-x-auto bg-card">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow>
                                    <TableHead className="w-10 text-center font-bold">#</TableHead>
                                    <TableHead className="min-w-[180px] font-bold">Site Name</TableHead>
                                    <TableHead className="min-w-[140px] font-bold">Location</TableHead>
                                    <TableHead className="min-w-[120px] font-bold">Type/Units</TableHead>
                                    <TableHead className="min-w-[100px] font-bold">Occ.</TableHead>
                                    <TableHead className="min-w-[150px] font-bold">Handover</TableHead>
                                    <TableHead className="min-w-[200px] font-bold">Notes</TableHead>
                                    <TableHead className="w-12"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {portfolioFields.map((field, index) => (
                                    <TableRow key={field.id} className="hover:bg-muted/10 transition-colors group">
                                        <TableCell className="text-center text-[10px] font-muted-foreground font-black opacity-30">{index + 1}</TableCell>
                                        <TableCell><Input className="h-9 border-transparent hover:border-border transition-colors bg-transparent focus-visible:bg-background" placeholder="e.g. Osu Office" {...register(`portfolioSnapshot.${index}.siteName`)} /></TableCell>
                                        <TableCell><Input className="h-9 border-transparent hover:border-border transition-colors bg-transparent focus-visible:bg-background" placeholder="e.g. Accra" {...register(`portfolioSnapshot.${index}.locationType`)} /></TableCell>
                                        <TableCell><Input className="h-9 border-transparent hover:border-border transition-colors bg-transparent focus-visible:bg-background" placeholder="e.g. Res/150u" {...register(`portfolioSnapshot.${index}.units`)} /></TableCell>
                                        <TableCell><Input className="h-9 border-transparent hover:border-border transition-colors bg-transparent focus-visible:bg-background" placeholder="Y/N" {...register(`portfolioSnapshot.${index}.occupancy`)} /></TableCell>
                                        <TableCell><Input className="h-9 border-transparent hover:border-border transition-colors bg-transparent focus-visible:bg-background cursor-pointer" type="date" {...register(`portfolioSnapshot.${index}.handoverDate`)} /></TableCell>
                                        <TableCell><Input className="h-9 border-transparent hover:border-border transition-colors bg-transparent focus-visible:bg-background" placeholder="..." {...register(`portfolioSnapshot.${index}.notes`)} /></TableCell>
                                        <TableCell>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label="Remove portfolio item"
                                                onClick={() => removePortfolio(index)}
                                                className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </section>

                {/* 4. Handover & Compliance */}
                <section className="space-y-8">
                    <SectionHeading icon={<ShieldCheck className="w-5 h-5" />} title="Handover & Compliance" />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 bg-muted/20 p-8 rounded-2xl border border-border/60">
                        <div className="space-y-8">
                            <SwitchField label="Handover Documents available?" {...register("handoverDocsAvailable")} />
                            <SwitchField label="Snag list / defects known?" {...register("snagListKnown")} />
                        </div>
                        <div className="space-y-8">
                            <SwitchField label="As-built drawings available?" {...register("asBuiltDrawings")} />
                            <div className="space-y-3">
                                <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest pl-1">DLP Period (Active)</Label>
                                <div className="grid grid-cols-2 gap-3">
                                    <Input type="date" className="cursor-pointer" {...register("dlpStart")} />
                                    <Input type="date" className="cursor-pointer" {...register("dlpEnd")} />
                                </div>
                                <CardDescription className="text-[10px] pl-1 opacity-60 italic">Start and end dates of warranty period</CardDescription>
                            </div>
                        </div>
                        <div className="col-span-full pt-4 border-t border-border/40">
                            <Field label="Required Compliance / Reporting">
                                <Textarea className="min-h-[80px] text-[13px] leading-relaxed" placeholder="e.g. HSE, Incident logs..." {...register("complianceReqs")} />
                            </Field>
                        </div>
                        <div className="col-span-full">
                            <Field label="Key OEM Warranties & Maintenance Providers">
                                <Textarea className="min-h-[100px] leading-relaxed" placeholder="Elevators, Generators, HVAC, Fire Systems..." {...register("keyOEMWarranties")} />
                            </Field>
                        </div>
                    </div>
                </section>

                {/* 5. Services Required */}
                <section className="space-y-8">
                    <SectionHeading icon={<Zap className="w-5 h-5" />} title="Services Required" />
                    <div className="bg-card p-6 rounded-xl border border-border/80">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
                            {[
                                "Hard FM / Technical O&M (MEP)",
                                "PPM Program Setup & Execution",
                                "Corrective & Reactive maintenance",
                                "Helpdesk & Work Order management",
                                "Vendor / Contractor supervision",
                                "Soft services (Cleaning, Landscaping)",
                                "Security & Access coordination",
                                "Utilities & Energy management",
                                "Asset Lifecycle planning",
                                "Warranty & DLP tracking",
                                "Routine Audits & Inspections",
                                "Budget tracking support",
                                "Tenant Engagement & Complaints",
                                "24/7 Emergency response readiness",
                                "Compliance & Fire safety support",
                                "TBC after facility assessment"
                            ].map((service) => (
                                <label key={service} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/40 cursor-pointer transition-colors group">
                                    <input
                                        type="checkbox"
                                        value={service}
                                        checked={servicesRequired.includes(service)}
                                        onChange={(e) => handleCheckboxChange("servicesRequired", service, e.target.checked)}
                                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                    />
                                    <span className="text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-all leading-tight">{service}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 6 & 7. KPIs & Commercials */}
                <div className="grid lg:grid-cols-2 gap-12">
                    <section className="space-y-8">
                        <SectionHeading icon={<Activity className="w-5 h-5" />} title="Service Level Expectations" />
                        <Card className="bg-card shadow-none border-border/60">
                            <CardContent className="pt-6 space-y-6">
                                <Field label="Target Response Times">
                                    <Input placeholder="e.g. Critical: 2h | Normal: 24h" {...register("responseTimes")} />
                                </Field>
                                <Field label="Reporting Frequency">
                                    <Input placeholder="e.g. Monthly" {...register("reportingFrequency")} />
                                </Field>
                                <Field label="Required KPIs & Success Metrics">
                                    <Textarea className="min-h-[80px]" {...register("requiredKPIs")} />
                                </Field>
                                <Field label="Communication Channels">
                                    <Input placeholder="e.g. Portal & WhatsApp" {...register("communicationChannels")} />
                                </Field>
                            </CardContent>
                        </Card>
                    </section>
                    <section className="space-y-8">
                        <SectionHeading icon={<Building className="w-5 h-5" />} title="Commercial Initial View" />
                        <Card className="bg-muted/5 shadow-none border-border/60">
                            <CardContent className="pt-6 space-y-6">
                                <Field label="Preferred Model">
                                    <Input placeholder="e.g. Fixed Fee" {...register("preferredModel")} />
                                </Field>
                                <Field label="Budget Constraints (if shared)">
                                    <Input placeholder="Enter details..." {...register("budgetConstraints")} />
                                </Field>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field label="Contract Term">
                                        <Input placeholder="e.g. 24 Months" {...register("contractTerm")} />
                                    </Field>
                                    <Field label="Mobilization Start">
                                        <Input type="date" className="cursor-pointer" {...register("startDate")} />
                                    </Field>
                                </div>
                                <Field label="Decision Timeline">
                                    <Input placeholder="e.g. 2 weeks" {...register("decisionTimeline")} />
                                </Field>
                            </CardContent>
                        </Card>
                    </section>
                </div>

                {/* 8. Next Steps Table */}
                <section className="space-y-8">
                    <div className="flex items-center justify-between border-b pb-4">
                        <SectionHeading icon={<Clock className="w-5 h-5" />} title="Agreed Next Steps" />
                        <Button 
                            type="button" 
                            variant="secondary" 
                            size="sm" 
                            className="h-8 gap-1.5 font-bold"
                            onClick={() => appendStep({ action: "", owner: "", dueDate: "", status: "Pending" })}
                        >
                            <PlusCircle className="w-3.5 h-3.5" /> Add Step
                        </Button>
                    </div>
                    
                    <div className="rounded-xl border border-border shadow-md overflow-hidden bg-card">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow>
                                    <TableHead className="min-w-[250px] font-bold">Action Item</TableHead>
                                    <TableHead className="w-[180px] font-bold">Owner</TableHead>
                                    <TableHead className="w-[180px] font-bold">Due Date</TableHead>
                                    <TableHead className="w-[180px] font-bold">Status/Notes</TableHead>
                                    <TableHead className="w-12"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {stepFields.map((field, index) => (
                                    <TableRow key={field.id} className="hover:bg-muted/10 transition-colors group">
                                        <TableCell><Input className="h-9 border-transparent hover:border-border transition-colors bg-transparent focus-visible:bg-background" placeholder="e.g. Proposal submission" {...register(`nextSteps.${index}.action`)} /></TableCell>
                                        <TableCell><Input className="h-9 border-transparent hover:border-border transition-colors bg-transparent focus-visible:bg-background" placeholder="Name" {...register(`nextSteps.${index}.owner`)} /></TableCell>
                                        <TableCell><Input className="h-9 border-transparent hover:border-border transition-colors bg-transparent focus-visible:bg-background text-xs cursor-pointer" type="date" {...register(`nextSteps.${index}.dueDate`)} /></TableCell>
                                        <TableCell>
                                            <Controller
                                                name={`nextSteps.${index}.status`}
                                                control={control}
                                                render={({ field }) => (
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <SelectTrigger className="h-8 border-transparent hover:border-border bg-transparent focus:bg-background">
                                                            <SelectValue placeholder="Status" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Pending">Pending</SelectItem>
                                                            <SelectItem value="In Progress">In Progress</SelectItem>
                                                            <SelectItem value="Completed">Completed</SelectItem>
                                                            <SelectItem value="On Hold">On Hold</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                )}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label="Remove step"
                                                onClick={() => removeStep(index)}
                                                className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </section>

                {/* 9. Final Notes & Sign-off */}
                <section className="space-y-12">
                    <Separator className="opacity-40" />
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <section className="space-y-6">
                            <SectionHeading icon={<FileText className="w-5 h-5" />} title="Additional Notes" />
                            <Textarea className="min-h-[220px] resize-none leading-relaxed italic" placeholder="Capture anything else not covered above..." {...register("additionalNotes")} />
                        </section>
                        <section className="space-y-6">
                            <SectionHeading icon={<PenTool className="w-5 h-5" />} title="Sign-off Verification" />
                            <div className="space-y-6 bg-muted/20 p-8 rounded-2xl border border-border/50">
                                <div className="grid grid-cols-2 gap-4">
                                    <Field label="Prepared By (RG)">
                                        <Input placeholder="Full Name" {...register("preparedBy")} />
                                    </Field>
                                    <Field label="Date">
                                        <Input type="date" className="cursor-pointer" {...register("meetingDate")} />
                                    </Field>
                                </div>
                                <Field label="Electronic Signature">
                                    <Input placeholder="Type full name to sign..." {...register("signature")} />
                                </Field>
                                <CardDescription className="text-[10px] uppercase tracking-wider font-semibold opacity-50 px-2 leading-relaxed">
                                    By signing above, you confirm the accuracy of sessions captured during the discovery meeting.
                                </CardDescription>
                            </div>
                        </section>
                    </div>
                </section>

                {/* SUBMIT BUTTON */}
                <div className="pt-16 flex flex-col items-center gap-4">
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-14 px-12 rounded-full bg-primary text-primary-foreground hover:scale-105 active:scale-95 transition-all shadow-xl shadow-primary/20 text-xs font-bold ring-offset-background uppercase tracking-[0.2em] group"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="animate-spin w-5 h-5 mr-3" />
                                Saving report...
                            </>
                        ) : (
                            <>
                                <Save className="w-5 h-5 mr-3 group-hover:rotate-12 transition-transform" />
                                Save Report
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}

// HELPER COMPONENTS
function SectionHeading({ icon, title }: { icon: React.ReactNode; title: string }) {
    return (
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center border border-primary/20 shadow-sm">
                {icon}
            </div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">{title}</h2>
        </div>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="space-y-2.5">
            <Label className="text-[11px] font-bold text-foreground/80 italic tracking-tight opacity-70 ml-1">{label}</Label>
            {children}
        </div>
    );
}

function SwitchField({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex items-center justify-between gap-4 py-2 cursor-pointer group">
        <span className="text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors leading-tight">{label}</span>
        <div className="relative inline-flex items-center">
            <input type="checkbox" {...props} className="sr-only peer" />
            <div className="w-10 h-5 bg-muted rounded-full peer-checked:bg-primary/30 transition-colors border border-border"></div>
            <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-muted-foreground rounded-full peer-checked:translate-x-5 peer-checked:bg-primary transition-transform shadow-sm"></div>
        </div>
  </label>
  );
}
