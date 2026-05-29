"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/portal/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Sparkles, CheckCircle2 } from "lucide-react";

interface AiResult {
  type: string;
  priority: string;
  score: number;
  department: string;
  sla: string;
  action: string;
  source: string;
}

export default function LogComplaintPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [classifying, setClassifying] = useState(false);
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    reporterName: "",
    reporterUnit: "",
  });

  const handleClassify = async () => {
    if (!formData.description) {
      toast.error("Please enter a description first");
      return;
    }

    setClassifying(true);
    try {
      const res = await fetch("/api/admin/ai/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: formData.description,
          location: formData.location,
        }),
      });

      if (!res.ok) throw new Error("Classification failed");
      const data = await res.json();
      setAiResult(data);
      toast.success("AI Classification complete");
    } catch {
      toast.error("Failed to classify complaint");
    } finally {
      setClassifying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error("Please fill in required fields");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          type: aiResult?.type,
          priority: aiResult?.priority,
          aiScore: aiResult?.score,
          aiAction: aiResult?.action,
          aiDepartment: aiResult?.department,
          aiSla: aiResult?.sla,
        }),
      });

      if (!res.ok) throw new Error("Failed to submit");
      toast.success("Complaint logged successfully");
      router.push("/admin/complaints");
    } catch {
      toast.error("An error occurred while logging the complaint");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="Log Complaint"
        subtitle="Record a new estate issue. Use AI to auto-classify the priority and department."
      />

      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <Card className="rounded-2xl shadow-sm border-border/60">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="title">Issue Title <span className="text-destructive">*</span></Label>
                <Input 
                  id="title" 
                  placeholder="e.g. Water leak in Block B" 
                  className="rounded-xl h-11"
                  value={formData.title}
                  onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input 
                    id="location" 
                    placeholder="e.g. Block B, Ground Floor" 
                    className="rounded-xl h-11"
                    value={formData.location}
                    onChange={e => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit / Apartment</Label>
                  <Input 
                    id="unit" 
                    placeholder="e.g. Apt 4B" 
                    className="rounded-xl h-11"
                    value={formData.reporterUnit}
                    onChange={e => setFormData(prev => ({ ...prev, reporterUnit: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="description">Detailed Description <span className="text-destructive">*</span></Label>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 text-purple-600 hover:text-purple-700 hover:bg-purple-100 dark:text-purple-400 dark:hover:bg-purple-900/30"
                    onClick={handleClassify}
                    disabled={classifying || !formData.description}
                  >
                    {classifying ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 mr-1.5" />}
                    Auto-Classify
                  </Button>
                </div>
                <Textarea 
                  id="description" 
                  placeholder="Describe the issue in detail..." 
                  className="rounded-xl min-h-[120px] resize-none"
                  value={formData.description}
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reporterName">Reporter Name</Label>
                <Input 
                  id="reporterName" 
                  placeholder="Who reported this?" 
                  className="rounded-xl h-11"
                  value={formData.reporterName}
                  onChange={e => setFormData(prev => ({ ...prev, reporterName: e.target.value }))}
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t">
                <Button type="button" variant="outline" onClick={() => router.back()} className="rounded-xl">Cancel</Button>
                <Button type="submit" disabled={loading} className="rounded-xl">
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Submit Complaint
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="rounded-2xl shadow-sm border-border/60 bg-muted/20">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 font-bold mb-4">
                <Sparkles className="w-4 h-4 text-purple-500" />
                AI Analysis
              </div>
              
              {!aiResult ? (
                <div className="text-center py-6 text-sm text-muted-foreground">
                  <p>Describe the issue and click Auto-Classify to see AI recommendations.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Category</p>
                    <p className="text-sm font-medium">{aiResult.type}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Priority</p>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      aiResult.priority === "CRITICAL" ? "bg-destructive/10 text-destructive" :
                      aiResult.priority === "HIGH" ? "bg-orange-500/10 text-orange-500" :
                      "bg-primary/10 text-primary"
                    }`}>
                      {aiResult.priority}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Routing</p>
                    <p className="text-sm font-medium">{aiResult.department}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Response SLA</p>
                    <p className="text-sm font-medium">{aiResult.sla}</p>
                  </div>
                  <div className="bg-background rounded-lg p-3 border text-xs leading-relaxed">
                    <p className="font-semibold mb-1 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-green-500"/> Recommended Action</p>
                    {aiResult.action}
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t text-[10px] text-muted-foreground font-medium">
                    <span>Confidence: {aiResult.score}%</span>
                    <span>Source: {aiResult.source === 'ai' ? 'LLM' : 'Rules'}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
