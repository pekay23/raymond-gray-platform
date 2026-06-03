"use client";

import { useState, useEffect } from "react";
import {
  Save, Loader2, ShieldAlert, Info,
  Cpu, HardDrive, Globe, Zap, Sparkles
} from "lucide-react";
import { AiProviderSettings } from "@/components/admin/AiProviderSettings";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
import { PasskeySecurityCard } from "@/components/portal/PasskeySecurityCard";
import { TotpSecurityCard } from "@/components/portal/TotpSecurityCard";
import { PushNotificationCard } from "@/components/portal/PushNotificationCard";

interface SystemStatus {
  database: { status: string; host: string };
  service: { status: string; host: string };
  engine: { status: string; host: string };
  latency: { status: string; host: string };
  supabase?: { status: string; host: string };
  ai?: { status: string; host: string };
  cache?: { status: string; host: string };
  memory?: { status: string; host: string };
  environment?: { status: string; host: string };
  runtime?: { status: string; host: string };
}

export type PaymentMethodType = 'BANK_TRANSFER' | 'MOMO' | 'CARD' | 'CASH';

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  isDefault: boolean;
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  routingNumber?: string;
  provider?: string;
  phoneNumber?: string; // Legacy
  momoNumbers?: string[];
  payCode?: string; // Legacy
  payCodes?: string[];
  qrCode?: string;
  name?: string;
  instructions?: string;
}

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe as Cloud, HardDrive as Server, Activity, Cpu as Terminal, Plus, Trash2, Building, Smartphone, Wallet as CreditCard, Receipt as Banknote, CheckCircle2, FileText } from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [isStatusLoading, setIsStatusLoading] = useState(true);

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [isAddingPayment, setIsAddingPayment] = useState(false);
  const [newPayment, setNewPayment] = useState<Partial<PaymentMethod>>({ type: 'BANK_TRANSFER' });

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/admin/system/status");
        if (res.ok) {
          const data = await res.json();
          setSystemStatus(data);
        }
      } catch (e) {
        console.error("Status fetch failed", e);
      } finally {
        setIsStatusLoading(false);
      }
    };

    const fetchFinance = async () => {
      try {
        const res = await fetch("/api/admin/settings/finance");
        if (res.ok) {
          const data = await res.json();
          if (data.paymentDetails) {
            if (Array.isArray(data.paymentDetails)) {
              setPaymentMethods(data.paymentDetails);
            } else if (typeof data.paymentDetails === 'object' && Object.keys(data.paymentDetails).length > 0) {
              setPaymentMethods([{
                id: Math.random().toString(36).substring(7),
                type: 'BANK_TRANSFER',
                isDefault: true,
                bankName: data.paymentDetails.bankName || "",
                accountName: data.paymentDetails.accountName || "",
                accountNumber: data.paymentDetails.accountNumber || "",
                routingNumber: data.paymentDetails.routingNumber || "",
                instructions: data.paymentDetails.instructions || "",
              }]);
            }
          }
        }
      } catch (e) {
        console.error("Finance fetch failed", e);
      }
    };

    fetchStatus();
    fetchFinance();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    toast.info("Protocol Update: Profile management locked in this deployment.");
    setIsLoading(false);
  };

  const handleSaveFinance = async (methodsToSave = paymentMethods) => {
    try {
      const res = await fetch("/api/admin/settings/finance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentDetails: methodsToSave }),
      });
      if (res.ok) {
        toast.success("Finance settings saved successfully.");
      } else {
        toast.error("Failed to save finance settings.");
      }
    } catch {
      toast.error("An error occurred.");
    }
  };

  const addPaymentMethod = () => {
    if (!newPayment.type) return;
    
    const method: PaymentMethod = {
      ...newPayment as PaymentMethod,
      id: Math.random().toString(36).substring(7),
      isDefault: paymentMethods.length === 0, // First one is default
    };
    
    const updated = [...paymentMethods, method];
    setPaymentMethods(updated);
    setIsAddingPayment(false);
    setNewPayment({ type: 'BANK_TRANSFER' });
    handleSaveFinance(updated);
  };

  const removePaymentMethod = (id: string) => {
    const updated = paymentMethods.filter(m => m.id !== id);
    if (updated.length > 0 && !updated.some(m => m.isDefault)) {
      updated[0].isDefault = true; // Ensure at least one is default
    }
    setPaymentMethods(updated);
    handleSaveFinance(updated);
  };

  const setDefaultPaymentMethod = (id: string) => {
    const updated = paymentMethods.map(m => ({ ...m, isDefault: m.id === id }));
    setPaymentMethods(updated);
    handleSaveFinance(updated);
  };

  const getPaymentIcon = (type: PaymentMethodType) => {
    switch (type) {
      case 'BANK_TRANSFER': return <Building className="w-5 h-5 text-primary" />;
      case 'MOMO': return <Smartphone className="w-5 h-5 text-primary" />;
      case 'CARD': return <CreditCard className="w-5 h-5 text-primary" />;
      case 'CASH': return <Banknote className="w-5 h-5 text-primary" />;
    }
  };

  const getPaymentTitle = (method: PaymentMethod) => {
    switch (method.type) {
      case 'BANK_TRANSFER': return method.bankName || 'Bank Transfer';
      case 'MOMO': return `${method.provider || 'Mobile Money'}`;
      case 'CARD': return method.name || 'Card Payment';
      case 'CASH': return method.name || 'Physical Cash';
    }
  };

  const getPaymentSubtitle = (method: PaymentMethod) => {
    switch (method.type) {
      case 'BANK_TRANSFER': return method.accountNumber ? `Acct: ${method.accountNumber}` : 'Account Details';
      case 'MOMO': 
        const phones = method.momoNumbers?.length ? method.momoNumbers.join(', ') : method.phoneNumber;
        const codes = method.payCodes?.length ? method.payCodes.join(', ') : method.payCode;
        return phones ? `Phone: ${phones}` : codes ? `Pay Code: ${codes}` : 'MOMO Details';
      case 'CARD': return 'Credit/Debit Card';
      case 'CASH': return 'Cash Payment';
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader
        title="Settings"
        subtitle="Manage your account and security."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
          <Zap className="h-3.5 w-3.5 fill-current" />
          Administrator
        </span>
      </PageHeader>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="flex flex-wrap sm:inline-flex items-center gap-1 rounded-[2rem] bg-muted/50 p-1 h-auto w-full sm:w-auto mb-6">
          <TabsTrigger value="general" className="flex-1 sm:flex-none rounded-full px-4 sm:px-5 py-2 text-[10px] sm:text-xs font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm">General</TabsTrigger>
          <TabsTrigger value="security" className="flex-1 sm:flex-none rounded-full px-4 sm:px-5 py-2 text-[10px] sm:text-xs font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm">Security</TabsTrigger>
          <TabsTrigger value="finance" className="flex-1 sm:flex-none rounded-full px-4 sm:px-5 py-2 text-[10px] sm:text-xs font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm">Finance</TabsTrigger>
          <TabsTrigger value="templates" className="flex-1 sm:flex-none rounded-full px-4 sm:px-5 py-2 text-[10px] sm:text-xs font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm">Templates</TabsTrigger>
          <TabsTrigger value="infrastructure" className="flex-1 sm:flex-none rounded-full px-4 sm:px-5 py-2 text-[10px] sm:text-xs font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm">Infrastructure</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 animate-in fade-in-50 duration-500 max-w-4xl">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 flex items-start gap-4 shadow-sm">
            <div className="bg-primary text-primary-foreground p-2 rounded-lg shadow-sm">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Profile Locked</h3>
              <p className="text-sm text-muted-foreground mt-1">Profile and security settings are read-only in this demo.</p>
            </div>
          </div>

          <SectionCard title="Profile" description="Personal information">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <Input id="displayName" type="text" defaultValue="Raymond Gray Admin" className="max-w-md" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue="admin@raymond-gray.org" disabled className="max-w-md bg-muted" />
              </div>
              <Button disabled={isLoading} className="mt-2">
                {isLoading ? <Loader2 className="mr-2 w-4 h-4 animate-spin" /> : <Save className="mr-2 w-4 h-4" />}
                Save Changes
              </Button>
            </form>
          </SectionCard>

          <PushNotificationCard />
        </TabsContent>

        <TabsContent value="security" className="space-y-6 animate-in fade-in-50 duration-500 max-w-5xl">
          <SectionCard title="Security" description="Password management">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input id="currentPassword" type="password" placeholder="••••••••" className="max-w-md" />
              </div>
              <div className="grid grid-cols-2 gap-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input id="newPassword" type="password" placeholder="New Secret" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input id="confirmPassword" type="password" placeholder="Confirm Secret" />
                </div>
              </div>
              <Button disabled={isLoading} variant="destructive" className="mt-2">
                {isLoading ? <Loader2 className="mr-2 w-4 h-4 animate-spin" /> : <ShieldAlert className="mr-2 w-4 h-4" />}
                Update Password
              </Button>
            </form>
          </SectionCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <PasskeySecurityCard />
            <TotpSecurityCard />
          </div>
        </TabsContent>

        <TabsContent value="finance" className="space-y-6 animate-in fade-in-50 duration-500 max-w-4xl">
          <SectionCard title="Invoicing Settings" description="Configure manual payment instructions that will appear on client invoices.">
            <div className="space-y-6">
              {paymentMethods.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {paymentMethods.map((method) => (
                    <div key={method.id} className={`p-4 rounded-xl border ${method.isDefault ? 'border-primary/50 bg-primary/5' : 'border-border bg-card'} flex flex-col relative overflow-hidden transition-all hover:shadow-sm`}>
                      {method.isDefault && (
                        <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-bl-lg">
                          Default
                        </div>
                      )}
                      <div className="flex items-start gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                          {getPaymentIcon(method.type)}
                        </div>
                        <div className="flex-1 min-w-0 pr-8">
                          <h4 className="font-bold text-sm truncate">{getPaymentTitle(method)}</h4>
                          <p className="text-xs text-muted-foreground truncate">{getPaymentSubtitle(method)}</p>
                        </div>
                      </div>
                      
                      {method.type === 'BANK_TRANSFER' && method.accountName && (
                        <div className="mt-2 text-xs bg-muted/30 p-2 rounded-md">
                          <span className="text-muted-foreground block text-[10px] uppercase mb-0.5">Account Name</span>
                          <span className="font-medium">{method.accountName}</span>
                        </div>
                      )}
                      
                      {method.type === 'MOMO' && (
                        <div className="mt-2 text-xs bg-muted/30 p-2 rounded-md space-y-2">
                          {(method.momoNumbers?.length ? true : !!method.phoneNumber) && (
                            <div>
                              <span className="text-muted-foreground block text-[10px] uppercase mb-0.5">MoMo Number(s)</span>
                              <span className="font-medium">{method.momoNumbers?.join(', ') || method.phoneNumber}</span>
                            </div>
                          )}
                          {(method.payCodes?.length ? true : !!method.payCode) && (
                            <div>
                              <span className="text-muted-foreground block text-[10px] uppercase mb-0.5">MoMo Pay Code(s)</span>
                              <span className="font-medium">{method.payCodes?.join(', ') || method.payCode}</span>
                            </div>
                          )}
                          {method.qrCode && (
                            <div>
                              <span className="text-muted-foreground block text-[10px] uppercase mb-0.5">QR Code</span>
                              <span className="font-medium">{method.qrCode}</span>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                        {!method.isDefault ? (
                          <Button variant="outline" size="sm" className="h-7 text-xs rounded-full gap-1.5" onClick={() => setDefaultPaymentMethod(method.id)}>
                            <CheckCircle2 className="w-3 h-3" /> Set Default
                          </Button>
                        ) : (
                          <div className="h-7 flex items-center px-2 text-xs font-semibold text-primary">
                            Active Default
                          </div>
                        )}
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10 hover:text-destructive rounded-full" onClick={() => removePaymentMethod(method.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center border border-dashed rounded-xl border-border">
                  <p className="text-sm text-muted-foreground mb-4">No payment methods configured.</p>
                </div>
              )}
              
              {!isAddingPayment ? (
                <Button onClick={() => setIsAddingPayment(true)} variant="outline" className="w-full border-dashed gap-2">
                  <Plus className="w-4 h-4" /> Add Payment Method
                </Button>
              ) : (
                <div className="p-5 rounded-xl border border-primary/20 bg-muted/20 space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-sm">New Payment Method</h4>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="paymentType">Payment Type</Label>
                    <select
                      id="paymentType"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      value={newPayment.type}
                      onChange={(e) => setNewPayment({ type: e.target.value as PaymentMethodType })}
                    >
                      <option value="BANK_TRANSFER">Bank Transfer</option>
                      <option value="MOMO">Mobile Money (MoMo)</option>
                      <option value="CARD">Credit/Debit Card</option>
                      <option value="CASH">Physical Cash</option>
                    </select>
                  </div>
                  
                  {newPayment.type === 'BANK_TRANSFER' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="bankName">Bank Name</Label>
                        <Input id="bankName" value={newPayment.bankName || ""} onChange={e => setNewPayment({...newPayment, bankName: e.target.value})} placeholder="e.g. Chase Bank" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="accountName">Account Name</Label>
                        <Input id="accountName" value={newPayment.accountName || ""} onChange={e => setNewPayment({...newPayment, accountName: e.target.value})} placeholder="Raymond Gray LLC" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="accountNumber">Account Number</Label>
                        <Input id="accountNumber" value={newPayment.accountNumber || ""} onChange={e => setNewPayment({...newPayment, accountNumber: e.target.value})} placeholder="•••• 1234" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="routingNumber">Routing / Sort Code</Label>
                        <Input id="routingNumber" value={newPayment.routingNumber || ""} onChange={e => setNewPayment({...newPayment, routingNumber: e.target.value})} placeholder="122000248" />
                      </div>
                    </div>
                  )}

                  {newPayment.type === 'MOMO' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="provider">Provider</Label>
                        <Input id="provider" value={newPayment.provider || ""} onChange={e => setNewPayment({...newPayment, provider: e.target.value})} placeholder="MTN, Telecel, AT..." />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="accountName">Account Name</Label>
                        <Input id="accountName" value={newPayment.accountName || ""} onChange={e => setNewPayment({...newPayment, accountName: e.target.value})} placeholder="Raymond Gray LLC" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="momoNumbers">MoMo Number(s)</Label>
                        <Input 
                          id="momoNumbers" 
                          value={newPayment.momoNumbers?.join(', ') ?? newPayment.phoneNumber ?? ""} 
                          onChange={e => setNewPayment({...newPayment, momoNumbers: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})} 
                          placeholder="024XXXXXXX, 020XXXXXXX" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="payCodes">MoMo Pay Code(s) / Merchant ID</Label>
                        <Input 
                          id="payCodes" 
                          value={newPayment.payCodes?.join(', ') ?? newPayment.payCode ?? ""} 
                          onChange={e => setNewPayment({...newPayment, payCodes: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})} 
                          placeholder="123456, 789012" 
                        />
                      </div>
                      <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="qrCode">QR Code (Text / Link / Shortcode)</Label>
                        <Input 
                          id="qrCode" 
                          value={newPayment.qrCode || ""} 
                          onChange={e => setNewPayment({...newPayment, qrCode: e.target.value})} 
                          placeholder="e.g. *170*... or https://..." 
                        />
                      </div>
                    </div>
                  )}

                  {(newPayment.type === 'CARD' || newPayment.type === 'CASH') && (
                    <div className="space-y-2">
                      <Label htmlFor="methodName">Display Name</Label>
                      <Input id="methodName" value={newPayment.name || ""} onChange={e => setNewPayment({...newPayment, name: e.target.value})} placeholder={newPayment.type === 'CARD' ? "e.g. Pay at Office Terminal" : "e.g. Cash at Front Desk"} />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="instructions">Additional Instructions</Label>
                    <textarea 
                      id="instructions"
                      className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      placeholder="Please include your invoice number as the payment reference."
                      value={newPayment.instructions || ""} 
                      onChange={e => setNewPayment({...newPayment, instructions: e.target.value})}
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <Button onClick={addPaymentMethod} className="gap-2">
                      <Save className="w-4 h-4" /> Save
                    </Button>
                    <Button variant="ghost" onClick={() => {
                      setIsAddingPayment(false);
                      setNewPayment({ type: 'BANK_TRANSFER' });
                    }}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6 animate-in fade-in-50 duration-500 max-w-4xl">
          <SectionCard title="Document Templates" description="Preview and manage how generated documents look.">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-border bg-card flex flex-col items-start gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Invoice Template</h4>
                    <p className="text-xs text-muted-foreground">Preview the standard invoice layout and test PDF generation.</p>
                  </div>
                </div>
                <Button asChild className="w-full mt-2" variant="outline">
                  <Link href="/admin/invoices/preview">Open Preview</Link>
                </Button>
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="infrastructure" className="space-y-6 animate-in fade-in-50 duration-500">
          <SectionCard title="System Status" description="Real-time infrastructure health">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              <StatusItem
                icon={<HardDrive className="w-4 h-4" />}
                label="Database"
                value={isStatusLoading ? "Syncing..." : systemStatus?.database.status ?? "Offline"}
                host={isStatusLoading ? "Neon PostgreSQL" : systemStatus?.database.host ?? "PostgreSQL"}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Cloud className="w-4 h-4" />}
                label="Supabase"
                value={isStatusLoading ? "Syncing..." : systemStatus?.supabase?.status ?? "Offline"}
                host={isStatusLoading ? "Measuring..." : systemStatus?.supabase?.host ?? "Supabase"}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Sparkles className="w-4 h-4" />}
                label="AI Provider"
                value={isStatusLoading ? "Syncing..." : systemStatus?.ai?.status ?? "Not Configured"}
                host={isStatusLoading ? "Measuring..." : systemStatus?.ai?.host ?? "No provider"}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Server className="w-4 h-4" />}
                label="Cache"
                value={isStatusLoading ? "Syncing..." : systemStatus?.cache?.status ?? "Offline"}
                host={isStatusLoading ? "Upstash Redis" : systemStatus?.cache?.host ?? "Upstash Redis"}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Globe className="w-4 h-4" />}
                label="Email Service"
                value={isStatusLoading ? "Syncing..." : systemStatus?.service.status ?? "Offline"}
                host={isStatusLoading ? "Resend API" : systemStatus?.service.host ?? "API Service"}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Cpu className="w-4 h-4" />}
                label="Engine"
                value={isStatusLoading ? "Production" : systemStatus?.engine.status ?? "Production"}
                host={isStatusLoading ? "Next.js 15.x" : systemStatus?.engine.host ?? "Next.js"}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Zap className="w-4 h-4" />}
                label="Latency"
                value={isStatusLoading ? "Checking..." : systemStatus?.latency.status ?? "N/A"}
                host={isStatusLoading ? "Measuring..." : systemStatus?.latency.host ?? "Checking..."}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Activity className="w-4 h-4" />}
                label="Memory"
                value={isStatusLoading ? "Checking..." : systemStatus?.memory?.status ?? "N/A"}
                host={isStatusLoading ? "Measuring..." : systemStatus?.memory?.host ?? "Checking..."}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Server className="w-4 h-4" />}
                label="Environment"
                value={isStatusLoading ? "Checking..." : systemStatus?.environment?.status ?? "N/A"}
                host={isStatusLoading ? "Measuring..." : systemStatus?.environment?.host ?? "Checking..."}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Terminal className="w-4 h-4" />}
                label="Runtime"
                value={isStatusLoading ? "Checking..." : systemStatus?.runtime?.status ?? "N/A"}
                host={isStatusLoading ? "Measuring..." : systemStatus?.runtime?.host ?? "Checking..."}
                isLoading={isStatusLoading}
              />
            </div>
          </SectionCard>

          <AiProviderSettings />
        </TabsContent>
      </Tabs>

      <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-50 pt-8">
        Raymond Gray Platform v4.0.5
      </p>
    </div>
  );
}

function StatusItem({ icon, label, value, host, isLoading }: { icon: React.ReactNode; label: string; value: string; host: string; isLoading?: boolean }) {
  return (
    <div className="flex flex-col space-y-1.5 p-4 rounded-xl border border-border bg-muted/30">
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <div className={isLoading ? "animate-pulse" : ""}>
        <p className={`text-sm font-bold ${
          value === 'Connected' || value === 'Operational' || value === 'Optimal' || value === 'Production'
            ? 'text-primary'
            : value === 'Error' || value === 'Disconnected'
            ? 'text-destructive'
            : 'text-amber-500'
        }`}>{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{host}</p>
      </div>
    </div>
  );
}