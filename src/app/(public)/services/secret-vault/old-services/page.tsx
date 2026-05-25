"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import Script from "next/script";
import { useState, useEffect, useRef } from "react";
import { ArrowRight, ShieldCheck, AlertTriangle } from "lucide-react";

interface VantaEffect {
  destroy: () => void;
}

interface VantaFactory {
  WAVES?: (options: {
    el: HTMLElement;
    mouseControls: boolean;
    touchControls: boolean;
    gyroControls: boolean;
    minHeight: number;
    minWidth: number;
    scale: number;
    scaleMobile: number;
    color: number;
    waveHeight: number;
    waveSpeed: number;
    zoom: number;
  }) => VantaEffect;
}

interface VantaWindow extends Window {
  VANTA?: VantaFactory;
}

// Soft Services Data mapped to confirmed current webp assets
const softServices = [
  { 
    title: "Front desk and Help desk | Raymond Gray", 
    desc: "Reception/front desk, visitor management, switchboard, helpdesk ticketing and concierge.",
    img: "/images/workethic.webp"
  },
  { 
    title: "Manned security solutions | Raymond Gray", 
    desc: "Uniformed guarding, reception security, patrols, keyholding, event security and 24/7 cover.",
    img: "/images/security.webp"
  },
  { 
    title: "Canteen & corporate catering | Raymond Gray", 
    desc: "Staff canteens, boardroom/events catering, menu planning, HACCP-aligned operations.",
    img: "/images/catering.webp"
  },
  { 
    title: "Landscaping & grounds maintenance | Raymond Gray", 
    desc: "Lawn care, hedging, tree work, irrigation checks and paving upkeep.",
    img: "/images/landscaping.webp"
  },
  { 
    title: "Waste Management | Raymond Gray", 
    desc: "Segregation, bins & collections, recycling and compliant disposal.",
    img: "/images/waste.webp"
  },
  { 
    title: "Travel management solutions | Raymond Gray", 
    desc: "Flights, hotels & apartments, visas, ground transport, group bookings and travel policy compliance.",
    img: "/images/travel.webp"
  },
  { 
    title: "Events management & coordination | Raymond Gray", 
    desc: "Venue sourcing, catering, AV/production, staffing, guest logistics and run-of-show coordination.",
    img: "/images/events.webp"
  },
  { 
    title: "Pest control / fumigation | Raymond Gray", 
    desc: "Preventive treatments, targeted eradication, monitoring and proofing.",
    img: "/images/fumigation.webp"
  },
  { 
    title: "Mail, dispatch & logistics | Raymond Gray", 
    desc: "On-site mailroom, courier dispatch, inter-office pouch runs, last-mile deliveries and tracked errands.",
    img: "/images/msil.webp"
  },
  { 
    title: "Real estate services | Raymond Gray", 
    desc: "Valuations, listings, tenanting and lease support for owners & investors.",
    img: "/images/realest.webp"
  },
  { 
    title: "Insurance & risk management | Raymond Gray", 
    desc: "Property & fleet insurance placement, renewals, claims handling and risk surveys.",
    img: "/images/insurance.webp"
  },
  { 
    title: "Cleaning and janitorial | Raymond Gray", 
    desc: "Daily & periodic cleaning, deep cleans, washroom hygiene and consumables.",
    img: "/images/cleaning.webp"
  },
];

export default function OldServicesPage() {
  const vantaRef = useRef<HTMLElement | null>(null);
  const vantaEffectRef = useRef<VantaEffect | null>(null);
  const [threeReady, setThreeReady] = useState(false);
  const [vantaReady, setVantaReady] = useState(false);

  useEffect(() => {
    if (!vantaReady || !vantaRef.current || vantaEffectRef.current) return;

    let effect: VantaEffect | null = null;

    try {
      const waves = (window as VantaWindow).VANTA?.WAVES;
      if (!waves) return;

      effect = waves({
        el: vantaRef.current,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200.00,
        minWidth: 200.00,
        scale: 1.00,
        scaleMobile: 1.00,
        color: 0x627d92,
        waveHeight: 4.50,
        waveSpeed: 0.65,
        zoom: 0.66,
      }) as VantaEffect;

      vantaEffectRef.current = effect;
    } catch (error) {
      console.warn("Vanta initialization failed:", error);
    }

    return () => {
      effect?.destroy();
      vantaEffectRef.current = null;
    };
  }, [vantaReady]);

  return (
    <div className="bg-slate-50 overflow-hidden">
      <Script
        id="three-r134"
        src="https://unpkg.com/three@0.134.0/build/three.min.js"
        strategy="afterInteractive"
        onReady={() => setThreeReady(true)}
      />
      {threeReady && (
        <Script
          id="vanta-waves"
          src="https://unpkg.com/vanta@latest/dist/vanta.waves.min.js"
          strategy="afterInteractive"
          onReady={() => setVantaReady(true)}
        />
      )}
      
      {/* VAULT LOCKOUT BANNER */}
      <div className="fixed top-0 left-0 w-full z-[100] bg-red-600 text-white text-center py-3 text-sm font-bold flex items-center justify-center gap-3 border-b border-red-700">
        <AlertTriangle className="w-4 h-4" />
        RESTORED HISTORICAL INTERFACE: &quot;Old Services&quot; 
        <Link href="/services/secret-vault" className="underline ml-2 text-white hover:opacity-80">Return to Vault Dashboard</Link>
      </div>

      {/* 1. HERO SECTION */}
      <section className="relative h-[60vh] md:h-screen flex items-center justify-center overflow-hidden bg-slate-900">
        <motion.div 
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5 }}
          className="absolute inset-0 z-0"
        >
          <Image 
            src="/images/hero-services.webp"
            alt="Raymond Gray Services"
            fill
            className="object-cover opacity-40"
            priority
            quality={100}
          />
          <div className="absolute inset-0 bg-linear-to-b from-slate-900/80 via-slate-900/50 to-slate-900" />
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="relative z-10 text-center max-w-5xl px-6"
        >
          <span className="text-blue-400 font-bold tracking-widest uppercase text-sm mb-4 block">
            What We Deliver
          </span>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Support You Can <br/> <span className="text-transparent bg-clip-text bg-linear-to-r from-red-500 to-amber-500">Count On!</span>
          </h1>
          
          <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 px-6 py-3 rounded-full mt-6">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            <span className="text-white font-medium text-lg">A 60-Day Workmanship Guarantee on All Repair Work!</span>
          </div>
        </motion.div>
      </section>

      {/* 2. CORE SERVICES GRID (Linking explicitly to Vault pages) */}
      <section ref={vantaRef} className="relative overflow-hidden bg-slate-950 py-24">
        <div className="absolute inset-0 bg-linear-to-b from-slate-950/45 via-slate-950/20 to-slate-950/55" />

        <div className="relative z-10 mx-auto max-w-7xl px-6 pointer-events-none">
          <div className="mb-16 text-center pointer-events-auto">
            <div className="mx-auto max-w-3xl rounded-[32px] border border-white/10 bg-slate-950/35 px-8 py-10 shadow-[0_24px_80px_rgba(2,12,27,0.28)] backdrop-blur-md">
              <span className="mb-3 block text-sm font-bold uppercase tracking-[0.35em] text-cyan-200/80">
                Historical Service Hub
              </span>
              <h2 className="mb-4 text-4xl font-bold text-white md:text-5xl">Vault Active Connections.</h2>
              <p className="text-slate-200/85">
                These historical cards have been patched to link directly to their **restored logic variants** inside the Secret Vault.
              </p>
            </div>
          </div>

          <div className="grid gap-8 pointer-events-auto md:grid-cols-2 lg:grid-cols-3">
            
            <TiltServiceCard 
              title="24/7 Emergency Repairs"
              desc="Rapid response for critical faults. We are always ready."
              linkHref="/services/secret-vault/emergency"
              linkText="Open Vault Variant"
              img="/images/247emerg.webp"
              color="red"
            />

            <TiltServiceCard 
              title="On-Demand Repair Services"
              desc="Quick fixes for everyday breakdowns and wear-and-tear."
              linkHref="/services/secret-vault/scheduled"
              linkText="Open Vault Variant"
              img="/images/ondemand.webp"
              color="blue"
            />

            <TiltServiceCard 
              title="Scheduled Maintenance"
              desc="Preventive servicing for HVAC, generators, and pumps."
              linkHref="/services/secret-vault/servicing"
              linkText="Open Vault Variant"
              img="/images/schedmaint.webp"
              color="blue"
            />

            <TiltServiceCard 
              title="Building Integrity Audit"
              desc="Comprehensive pre-takeover inspection and performance audits."
              linkHref="/services/secret-vault/audit"
              linkText="Open Vault Variant"
              img="/images/bia.webp"
              color="blue"
            />

            <TiltServiceCard 
              title="Interior Design & Finishing"
              desc="Transforming spaces with high-end aesthetics."
              linkHref="#"
              linkText="Static Historical Component"
              img="/images/interiordesign.webp"
              color="red"
            />

            <TiltServiceCard 
              title="Vehicle Repairs & Servicing"
              desc="Full-service vehicle maintenance: A1-B2 packages, diagnostics, and repairs."
              linkHref="/services/secret-vault/vehicle-repairs"
              linkText="Open Vault Variant"
              img="/images/fleetmaint.webp"
              color="red"
            />

          </div>
        </div>
      </section>

      {/* 3. SOFT SERVICES (Interactive Reveal with Images) */}
      <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <span className="text-blue-400 font-bold uppercase tracking-widest mb-2 block">Historical Design Context</span>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Legacy Soft Services Layout</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {softServices.map((service, index) => (
              <SoftServiceCard key={index} title={service.title} desc={service.desc} img={service.img} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function TiltServiceCard({ title, desc, linkText, linkHref, color, img }: { title: string, desc: string, linkText: string, linkHref: string, color: "blue" | "red", img: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useSpring(x, { stiffness: 500, damping: 100 });
  const mouseY = useSpring(y, { stiffness: 500, damping: 100 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const xPos = (e.clientX - left) / width - 0.5;
    const yPos = (e.clientY - top) / height - 0.5;
    x.set(xPos * 12);
    y.set(yPos * -12);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  const rotateX = useTransform(mouseY, (value) => value);
  const rotateY = useTransform(mouseX, (value) => value);

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className="relative h-[400px] rounded-3xl overflow-hidden cursor-pointer group shadow-xl"
    >
      <Image src={img} alt={title} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
      <div className="absolute inset-0 bg-linear-to-t from-slate-900 via-slate-900/50 to-transparent opacity-90 group-hover:opacity-80 transition-opacity" />

      <div className="absolute inset-0 flex flex-col justify-end p-8" style={{ transform: "translateZ(30px)" }}>
        <h3 className="text-2xl font-bold text-white mb-2 leading-tight">{title}</h3>
        <p className="text-slate-300 text-sm mb-6 line-clamp-2">{desc}</p>
        
        <Link href={linkHref} className={`font-bold text-sm flex items-center gap-2 transition-colors ${
          color === 'blue' ? 'text-blue-400 group-hover:text-blue-300' : 'text-red-400 group-hover:text-red-300'
        }`}>
          {linkText} <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
}

function SoftServiceCard({ title, desc, img }: { title: string, desc: string, img: string }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative h-64 rounded-2xl overflow-hidden cursor-pointer group shadow-lg border border-slate-700/50"
    >
      <Image 
        src={img} 
        alt={title} 
        fill 
        className={`object-cover transition-transform duration-700 ${isHovered ? "scale-110 blur-sm" : "scale-100"}`} 
      />
      <div className="absolute inset-0 bg-slate-900/70 group-hover:bg-slate-900/90 transition-colors duration-300" />

      <div className={`absolute inset-0 flex items-center justify-center p-6 text-center transition-all duration-300 ${isHovered ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"}`}>
        <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors">{title}</h3>
      </div>

      <div className={`absolute inset-0 flex flex-col items-center justify-center p-8 text-center transition-all duration-300 ${isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
        <h3 className="text-xl font-bold text-blue-400 mb-3">{title}</h3>
        <p className="text-sm text-slate-200 font-medium leading-relaxed">{desc}</p>
      </div>
    </motion.div>
  );
}
