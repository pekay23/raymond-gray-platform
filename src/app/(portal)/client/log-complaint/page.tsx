"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/portal/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, ArrowLeft, ShieldCheck } from "lucide-react";

export default function ClientLogComplaintPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    reporterUnit: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error("Please fill in required fields");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/client/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to submit");
      }
      
      const complaint = await res.json();
      toast.success(`Complaint logged successfully. Ref: ${complaint.ref}`);
      router.push("/client/complaints");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "An error occurred while logging the complaint");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-3xl mx-auto animate-in fade-in duration-500">
      <div className="flex items-center gap-4 mb-2">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-muted/50 hover:bg-muted">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <PageHeader
          title="Log a Complaint"
          subtitle="Report an issue or concern in your facility."
        />
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_250px]">
        <Card className="rounded-2xl shadow-sm border-border/60">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="title">Issue Title <span className="text-destructive">*</span></Label>
                <Input 
                  id="title" 
                  placeholder="e.g. AC not working in Meeting Room A" 
                  className="rounded-xl h-11"
                  value={formData.title}
                  onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="location">Location / Building</Label>
                  <Input 
                    id="location" 
                    placeholder="e.g. Block B, Ground Floor" 
                    className="rounded-xl h-11"
                    value={formData.location}
                    onChange={e => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit / Apartment / Room</Label>
                  <Input 
                    id="unit" 
                    placeholder="e.g. Room 402" 
                    className="rounded-xl h-11"
                    value={formData.reporterUnit}
                    onChange={e => setFormData(prev => ({ ...prev, reporterUnit: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Detailed Description <span className="text-destructive">*</span></Label>
                <Textarea 
                  id="description" 
                  placeholder="Please describe the issue in detail, including any steps already taken." 
                  className="rounded-xl min-h-[150px] resize-none"
                  value={formData.description}
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t mt-6">
                <Button type="button" variant="ghost" onClick={() => router.back()} className="rounded-xl">Cancel</Button>
                <Button type="submit" disabled={loading} className="rounded-xl bg-coral-600 hover:bg-coral-700 text-white shadow-sm">
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Submit Complaint
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="rounded-2xl shadow-sm border-border/60 bg-muted/20">
            <CardHeader className="p-5 pb-0">
              <CardTitle className="text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                What happens next?
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 text-sm text-muted-foreground space-y-4">
              <p>
                When you submit a complaint, our automated system immediately classifies the priority and routes it to the appropriate team.
              </p>
              <p>
                You can track the status of your complaint in the <strong>My Complaints</strong> section.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
