"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText, Save, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function TechnicianDiscoveryNewPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    meetingDate: new Date().toISOString().split("T")[0],
    contactPerson: "",
    meetingLocation: "",
    opportunityType: "",
    clientObjectives: "",
    painPoints: "",
    servicesRequired: "",
    notes: "",
  });

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.contactPerson.trim() || !form.meetingLocation.trim() || !form.opportunityType) {
      toast.error("Please fill in Contact Person, Location, and Opportunity Type.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetingDate: form.meetingDate,
          contactPerson: form.contactPerson,
          meetingLocation: form.meetingLocation,
          opportunityType: form.opportunityType,
          clientObjectives: form.clientObjectives,
          painPoints: form.painPoints,
          servicesRequired: form.servicesRequired
            ? form.servicesRequired.split(",").map((s) => s.trim()).filter(Boolean)
            : [],
          notes: form.notes,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to create report");
      }

      const report = await res.json();
      toast.success("Discovery report created");
      router.push(`/technician/discovery/${report.data?.id || ""}`);
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create report";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Link
          href="/technician/discovery"
          className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">New Discovery Report</h1>
          <p className="text-muted-foreground text-sm">Record site assessment findings.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Meeting Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="meetingDate">Meeting Date</Label>
              <Input
                id="meetingDate"
                type="date"
                value={form.meetingDate}
                onChange={(e) => handleChange("meetingDate", e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="contactPerson">Contact Person *</Label>
              <Input
                id="contactPerson"
                placeholder="Full name"
                value={form.contactPerson}
                onChange={(e) => handleChange("contactPerson", e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="meetingLocation">Meeting Location *</Label>
              <Input
                id="meetingLocation"
                placeholder="Site address"
                value={form.meetingLocation}
                onChange={(e) => handleChange("meetingLocation", e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="opportunityType">Opportunity Type *</Label>
              <Select value={form.opportunityType} onValueChange={(v) => handleChange("opportunityType", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IFM">IFM — Integrated Facility Management</SelectItem>
                  <SelectItem value="M&E">M&E — Mechanical & Electrical</SelectItem>
                  <SelectItem value="HVAC">HVAC</SelectItem>
                  <SelectItem value="Workplace">Workplace Services</SelectItem>
                  <SelectItem value="Hospitality">Hospitality</SelectItem>
                  <SelectItem value="Security">Security</SelectItem>
                  <SelectItem value="Energy">Energy & Power</SelectItem>
                  <SelectItem value="Fire">Fire & Safety</SelectItem>
                  <SelectItem value="EV">EV & Fleet</SelectItem>
                  <SelectItem value="Construction">Construction Finishing</SelectItem>
                  <SelectItem value="Residential">Residential</SelectItem>
                  <SelectItem value="Specialist">Specialist</SelectItem>
                  <SelectItem value="BuildMyHome">Build My Home</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Client Objectives
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="clientObjectives">Objectives</Label>
              <Textarea
                id="clientObjectives"
                placeholder="What does the client want to achieve?"
                rows={3}
                value={form.clientObjectives}
                onChange={(e) => handleChange("clientObjectives", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="painPoints">Pain Points</Label>
              <Textarea
                id="painPoints"
                placeholder="Current challenges or frustrations"
                rows={3}
                value={form.painPoints}
                onChange={(e) => handleChange("painPoints", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Services & Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="servicesRequired">Services Required</Label>
              <Input
                id="servicesRequired"
                placeholder="e.g. M&E, Cleaning, Security (comma-separated)"
                value={form.servicesRequired}
                onChange={(e) => handleChange("servicesRequired", e.target.value)}
              />
              <p className="text-[10px] text-muted-foreground mt-1">Separate with commas</p>
            </div>
            <div>
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any other observations or notes..."
                rows={4}
                value={form.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="button" variant="outline" asChild>
            <Link href="/technician/discovery">Cancel</Link>
          </Button>
          <Button type="submit" disabled={submitting} className="flex-1 gap-2">
            {submitting ? (
              "Saving..."
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Report
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}