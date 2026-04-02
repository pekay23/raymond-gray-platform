"use client";

import { motion, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useRef, useEffect } from "react";
import { ArrowRight, ChevronDown, Heart, Award, Handshake } from "lucide-react";
import * as THREE from "three";
// @ts-expect-error // Vanta requires window context which isn't available during SSR
import WAVES from "vanta/dist/vanta.waves.min";

interface VantaEffect {
  destroy: () => void;
}

const differenceCards = [
  {
    title: "Commitment",
    desc: "We build long-term working partnerships by staying ahead on innovation, quality delivery, and client satisfaction so our support keeps adding value over time.",
    icon: Handshake,
    img: "/commit.jpg",
    label: "Partnership First",
  },
  {
    title: "Work Ethic",
    desc: "We solve issues before they become problems, stay responsive when it matters most, and bring the same care whether the task is urgent, routine, large, or small.",
    icon: Heart,
    img: "/workethic.jpg",
    label: "Proactive Support",
  },
  {
    title: "Quality",
    desc: "Our quality management process is reinforced through audits, reviews, and swift corrective action so standards stay visible, measurable, and dependable.",
    icon: Award,
    img: "/quality.jpg",
    label: "Measured Delivery",
  },
] as const;

export default function Home() {
  const heroRef = useRef<HTMLElement | null>(null);
  const vantaRef = useRef<HTMLElement | null>(null);
  const vantaEffectRef = useRef<VantaEffect | null>(null);

  useEffect(() => {
    if (!vantaRef.current || vantaEffectRef.current) return;

    let effect: VantaEffect | null = null;

    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) return;

      effect = WAVES({
        el: vantaRef.current,
        THREE: THREE,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200.0,
        minWidth: 200.0,
        scale: 1.0,
        scaleMobile: 1.0,
        color: 0x194f79,
        waveHeight: 4.5,
        waveSpeed: 0.65,
        zoom: 0.66,
      }) as VantaEffect;

      vantaEffectRef.current = effect;
    } catch {
      // Leave the static gradient fallback in place if Vanta cannot initialize.
    }

    return () => {
      effect?.destroy();
      vantaEffectRef.current = null;
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="bg-slate-50">
      {/* 1. HERO SECTION */}
      <section
        ref={heroRef}
        className="relative flex h-screen flex-col items-center justify-center overflow-hidden bg-slate-900"
      >
        <motion.div style={{ y, opacity }} className="absolute inset-0 z-0">
          <Image
            src="/images/hero-home.webp"
            alt="Building Maintenance"
            fill
            className="object-cover"
            priority
            quality={100}
          />
          <div className="absolute inset-0 bg-linear-to-b from-slate-900/80 via-slate-900/60 to-slate-900" />
        </motion.div>

        <div className="relative z-10 max-w-5xl px-6 pt-20 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <span className="mb-6 inline-block rounded-full border border-blue-400/30 bg-blue-500/20 px-4 py-1 text-sm font-bold uppercase tracking-widest text-blue-300 backdrop-blur-md">
              Everything You Need, Under One Provider
            </span>
            <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              Building Maintenance & <br />
              <span className="bg-linear-to-r from-blue-400 to-white bg-clip-text text-transparent">
                Facility Support Services
              </span>
            </h1>
            <p className="mx-auto max-w-3xl text-lg font-light leading-relaxed text-slate-300 md:text-xl">
              From technical maintenance and compliance to everyday comfort, catering, and residential support,
              Raymond Gray delivers seamless, integrated solutions that keep your spaces running perfectly so you
              can focus on what matters most.
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="absolute bottom-12 left-0 right-0 z-20 flex flex-col items-center gap-4"
        >
          <div className="mt-4 animate-bounce text-slate-400">
            <ChevronDown className="h-6 w-6" />
          </div>
        </motion.div>
      </section>

      {/* 2. SERVICES (3D Tilt Grid with Images) */}
      <section className="relative overflow-hidden bg-slate-900 py-32 text-white">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />

        <div className="relative z-10 mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <h2 className="text-4xl font-bold md:text-5xl">Core Solutions</h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <TiltServiceCard
              title="Integrated Facility Management"
              desc="Seamless Soft and Hard Facility Services."
              linkText="Explore IFM"
              linkHref="/services/ifm"
              color="blue"
              img="/exploreifm.jpg"
            />
            <TiltServiceCard
              title="Engineering Services"
              desc="Efficient Reliable Building Operations."
              linkText="Explore Engineering"
              linkHref="/services/engineering"
              color="blue"
              img="/engineeringservices.jpg"
            />
            <TiltServiceCard
              title="Construction Finishing"
              desc="Classy Quality Finishes."
              linkText="Explore Finishing"
              linkHref="/services/construction"
              color="red"
              img="/construfin.jpg"
            />
          </div>
        </div>
      </section>

      {/* 3. THE DIFFERENCE (Vanta Waves Background) */}
      <section ref={vantaRef} className="relative overflow-hidden bg-slate-950 py-28 text-white">
        <div className="absolute inset-0 bg-linear-to-b from-slate-950/65 via-slate-950/45 to-slate-950/80" />
        <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-slate-900 to-transparent" />

        <div className="relative z-10 mx-auto max-w-7xl px-6">
          <div className="mb-16 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div className="max-w-3xl">
              <span className="mb-4 block text-sm font-bold uppercase tracking-[0.35em] text-cyan-200/85">
                The Raymond Gray Difference
              </span>
              <h2 className="text-4xl font-bold leading-tight md:text-5xl">
                A steadier way to manage demanding spaces.
              </h2>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-200/90">
                The wave field sets a calmer tone here while the message stays practical: reliable response,
                disciplined delivery, and a team that keeps pressure off your operation by staying ahead of issues.
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="rounded-[28px] border border-white/15 bg-white/10 p-6 backdrop-blur-xl"
            >
              <p className="text-xs font-bold uppercase tracking-[0.32em] text-cyan-100/80">Integrated Coverage</p>
              <div className="mt-6 grid grid-cols-3 gap-4 text-left">
                <div>
                  <div className="text-3xl font-bold text-white">24/7</div>
                  <div className="mt-2 text-sm text-slate-200/75">Responsive support when operations cannot wait.</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">1</div>
                  <div className="mt-2 text-sm text-slate-200/75">Aligned partner across technical and soft services.</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">100%</div>
                  <div className="mt-2 text-sm text-slate-200/75">Attention on consistency, visibility, and follow-through.</div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {differenceCards.map(({ title, desc, icon: Icon, img, label }) => (
              <FeatureCard
                key={title}
                title={title}
                desc={desc}
                icon={<Icon />}
                img={img}
                label={label}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. STATS & TRUST */}
      <section className="border-y border-slate-200 bg-slate-100 py-20">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h2 className="mb-4 text-3xl font-bold text-slate-900">Your Trusted Facilities Support Partner</h2>
          <p className="mx-auto mb-12 max-w-3xl text-lg text-slate-600">
            At Raymond Gray, we specialize in integrated facilities management, ensuring optimal performance for
            corporate, residential, and institutional clients through our comprehensive services.
          </p>

          <div className="mx-auto grid max-w-2xl grid-cols-2 gap-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="mb-2 text-5xl font-bold text-blue-600">15+</div>
              <div className="font-bold uppercase tracking-wider text-slate-500">Trusted Partners</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="mb-2 text-5xl font-bold text-red-600">15</div>
              <div className="font-bold uppercase tracking-wider text-slate-500">Client Satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FINAL CTA */}
      <section className="relative overflow-hidden bg-linear-to-br from-[#1E3059] to-blue-900 py-24 text-white">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />

        <div className="relative z-10 mx-auto max-w-5xl px-6 text-center">
          <h2 className="mb-8 text-3xl font-bold leading-tight drop-shadow-lg md:text-5xl">
            One partner. One contract. One SLA. <br />
            <span className="text-blue-300">It&apos;s just who we are!</span>
          </h2>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-10 py-5 text-lg font-bold text-slate-900 shadow-xl transition-all hover:-translate-y-1 hover:bg-slate-100"
          >
            Get Started Today <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  title,
  desc,
  icon,
  img,
  label,
}: {
  title: string;
  desc: string;
  icon: React.ReactNode;
  img: string;
  label: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -10 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      className="group relative flex h-full min-h-[420px] flex-col justify-end overflow-hidden rounded-[28px] border border-white/12 bg-slate-950/35 p-8 shadow-[0_24px_80px_rgba(2,12,27,0.32)] backdrop-blur-sm"
    >
      <Image src={img} alt={title} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
      <div className="absolute inset-0 bg-linear-to-b from-[#06111d]/35 via-[#081725]/55 to-[#02060d]/92 transition-colors group-hover:from-[#0b1f31]/25 group-hover:via-[#0a2235]/45 group-hover:to-[#02060d]/88" />
      <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-cyan-200/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative z-10">
        <span className="mb-5 inline-flex rounded-full border border-cyan-100/15 bg-white/8 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.28em] text-cyan-100/75">
          {label}
        </span>
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-white backdrop-blur-sm transition-colors group-hover:text-cyan-200">
          <div className="[&>svg]:h-7 [&>svg]:w-7">{icon}</div>
        </div>
        <h3 className="mb-4 text-2xl font-bold text-white transition-colors group-hover:text-cyan-100">{title}</h3>
        <p className="text-sm leading-relaxed text-slate-200/88">{desc}</p>
      </div>
    </motion.div>
  );
}

function TiltServiceCard({
  title,
  desc,
  linkText,
  linkHref,
  color,
  img,
}: {
  title: string;
  desc: string;
  linkText: string;
  linkHref: string;
  color: "blue" | "red";
  img: string;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useSpring(x, { stiffness: 500, damping: 100 });
  const mouseY = useSpring(y, { stiffness: 500, damping: 100 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const xPos = (e.clientX - left) / width - 0.5;
    const yPos = (e.clientY - top) / height - 0.5;
    x.set(xPos * 15);
    y.set(yPos * -15);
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
      className="group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-slate-700 p-10 transition-colors"
    >
      <Image
        src={img}
        alt={title}
        fill
        className="object-cover opacity-50 transition-transform duration-700 group-hover:scale-110 group-hover:opacity-60"
      />
      <div className="absolute inset-0 z-0 bg-linear-to-t from-slate-900 via-slate-900/60 to-transparent" />

      <div style={{ transform: "translateZ(30px)" }} className="relative z-10 pt-8">
        <h3 className="mb-4 text-3xl font-bold leading-tight text-white">{title}</h3>
        <p className="mb-6 leading-relaxed text-slate-300">{desc}</p>
      </div>

      <div style={{ transform: "translateZ(20px)" }} className="relative z-10">
        <Link
          href={linkHref}
          className={`flex items-center gap-2 text-sm font-bold ${
            color === "blue" ? "text-blue-400 group-hover:text-blue-300" : "text-red-400 group-hover:text-red-300"
          }`}
        >
          {linkText} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </motion.div>
  );
}
