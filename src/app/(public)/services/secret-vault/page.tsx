"use client";

import Link from "next/link";
import { AlertTriangle, Zap, Car, ArrowRight, Shield, ClipboardCheck, Calendar, Wrench } from "lucide-react";

export default function SecretVaultIndex() {
  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-red-500 pt-32 pb-20">
      
      <div className="max-w-5xl mx-auto px-6">
        
        {/* Warning Box */}
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 flex items-start gap-4 mb-12">
          <AlertTriangle className="w-6 h-6 text-red-500 shrink-0 mt-1" />
          <div>
            <h2 className="font-bold text-red-500 uppercase tracking-widest text-sm mb-1">Restricted Access</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              This sector holds restored historical operational vectors. These are NOT linked to standard navigation arrays. 
              All subsystems (Map Picking, Cloudinary Uploads, WhatsApp generation, Booking pipelines) are functional within this loop.
            </p>
          </div>
        </div>

        {/* Header */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-8 h-8 text-blue-500" />
            <span className="text-blue-500 font-mono text-xs uppercase tracking-[0.3em]">Operational Archive</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tighter mb-6">
            The Legacy Vault
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl leading-relaxed">
            Access the original segmented dynamic forms previously hosted at root servicing routes.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Emergency */}
          <Link href="/services/secret-vault/emergency" className="group block">
            <div className="h-full bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:bg-slate-800/50 hover:border-red-500/50 hover:shadow-[0_0_40px_rgba(220,38,38,0.15)] transition-all duration-500 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-500"><Zap className="w-32 h-32" /></div>
              <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/20 mb-6 group-hover:bg-red-500/20 transition-colors"><Zap className="w-6 h-6 text-red-500" /></div>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">Emergency Form <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all" /></h3>
              <p className="text-slate-400 text-xs leading-relaxed">High-priority dispatch matrix with conditional urgency selectors and GPS tracking.</p>
            </div>
          </Link>

          {/* Vehicle */}
          <Link href="/services/secret-vault/vehicle-repairs" className="group block">
            <div className="h-full bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:bg-slate-800/50 hover:border-blue-500/50 hover:shadow-[0_0_40px_rgba(37,99,235,0.15)] transition-all duration-500 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-500"><Car className="w-32 h-32" /></div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 mb-6 group-hover:bg-blue-500/20 transition-colors"><Car className="w-6 h-6 text-blue-500" /></div>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">Automotive Matrix <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all" /></h3>
              <p className="text-slate-400 text-xs leading-relaxed">Tier Maps (A1-B2), conditional roadside recovery location triggers, and scheduling.</p>
            </div>
          </Link>

          {/* Audit */}
          <Link href="/services/secret-vault/audit" className="group block">
            <div className="h-full bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:bg-slate-800/50 hover:border-emerald-500/50 hover:shadow-[0_0_40px_rgba(16,185,129,0.15)] transition-all duration-500 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-500"><ClipboardCheck className="w-32 h-32" /></div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 mb-6 group-hover:bg-emerald-500/20 transition-colors"><ClipboardCheck className="w-6 h-6 text-emerald-500" /></div>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">Building Audit <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all" /></h3>
              <p className="text-slate-400 text-xs leading-relaxed">Complex assessor with dynamic equipment inventory repeaters and file upload streaming.</p>
            </div>
          </Link>

          {/* Scheduled */}
          <Link href="/services/secret-vault/scheduled" className="group block">
            <div className="h-full bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:bg-slate-800/50 hover:border-amber-500/50 hover:shadow-[0_0_40px_rgba(245,158,11,0.15)] transition-all duration-500 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-500"><Calendar className="w-32 h-32" /></div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 mb-6 group-hover:bg-amber-500/20 transition-colors"><Calendar className="w-6 h-6 text-amber-500" /></div>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">Scheduled Form <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all" /></h3>
              <p className="text-slate-400 text-xs leading-relaxed">Optimized 3-to-5 day timeframe gating for standard low-urgency repairs and planned site visits.</p>
            </div>
          </Link>

          {/* Servicing */}
          <Link href="/services/secret-vault/servicing" className="group block">
            <div className="h-full bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:bg-slate-800/50 hover:border-purple-500/50 hover:shadow-[0_0_40px_rgba(168,85,247,0.15)] transition-all duration-500 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-500"><Wrench className="w-32 h-32" /></div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20 mb-6 group-hover:bg-purple-500/20 transition-colors"><Wrench className="w-6 h-6 text-purple-500" /></div>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">Equipment Servicing <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all" /></h3>
              <p className="text-slate-400 text-xs leading-relaxed">Equipment-specific diagnostic intake storing Age, Capacity, Brand and Last-Serviced metadata.</p>
            </div>
          </Link>

          {/* OLD SERVICES RESTORATION */}
          <Link href="/services/secret-vault/old-services" className="group block col-span-1 md:col-span-2 lg:col-span-3">
            <div className="h-full bg-linear-to-r from-slate-900 to-slate-950 border-2 border-dashed border-slate-700/50 rounded-2xl p-10 hover:bg-slate-800/50 hover:border-blue-500/80 hover:shadow-[0_0_60px_rgba(59,130,246,0.15)] transition-all duration-500 relative overflow-hidden group flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 mb-6 group-hover:bg-blue-500/20 group-hover:border-blue-500 transition-all">
                <Shield className="w-8 h-8 text-slate-500 group-hover:text-blue-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 flex items-center gap-3">
                Launch Restored &quot;Old Services&quot; Hub 
                <ArrowRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
              </h3>
              <p className="text-slate-400 text-sm max-w-lg">
                Launches the exact historical main marketing router page with active 3D-tilt-cards retrofitted to link back into these 5 vault vectors.
              </p>
            </div>
          </Link>

        </div>

        {/* Bottom Utility */}
        <div className="mt-20 pt-10 border-t border-slate-900 text-center">
          <Link href="/" className="text-slate-500 hover:text-white transition text-sm font-mono uppercase tracking-widest">
            ← Eject to Main Feed
          </Link>
        </div>

      </div>

    </div>
  );
}
