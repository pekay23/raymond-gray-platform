import Image from "next/image";
import Link from "next/link";
import { DisplayHeading, Reveal } from "@/components/public";

interface FinalCtaProps {
  title?: string | React.ReactNode;
  label?: string;
  secondaryBtn?: {
    label: string;
    href: string;
  };
}

export function FinalCtaSection({ 
  title = <>Tell us about your <em>building</em>, project, or fleet.</>,
  label = "— Start with an Assessment",
  secondaryBtn = { label: "About Raymond Gray", href: "/about" }
}: FinalCtaProps) {
  return (
    <section className="relative overflow-hidden py-20 lg:py-32 px-(--rg-pad-x) text-center text-white" data-screen-label="Connect">
      <Reveal variant="img" delay={0} className="absolute inset-0 z-0 h-full w-full">
        <Image
          src="/images/sections/home/connect.webp"
          alt="Premium architectural detail"
          fill
          sizes="100vw"
          className="object-cover brightness-[0.35]"
        />
      </Reveal>
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 flex flex-col items-center">
        <Reveal delay={0} className="mb-10">
          <span className="font-mono text-[10px] tracking-widest uppercase text-white/70 block text-center">{label}</span>
        </Reveal>
        
        <Reveal delay={120} className="mb-10">
          <DisplayHeading size="xl" className="max-w-[20ch] mx-auto m-0 text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
            {title}
          </DisplayHeading>
        </Reveal>
        
        <Reveal delay={240} className="mb-24">
          <p className="rg-lede max-w-[60ch] mx-auto m-0 text-white/95! drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)] text-center">
            We&rsquo;ll schedule a short assessment and return a tailored proposal —
            scope, staffing matrix, SLAs, mobilisation, and commercials. Every
            proposal is built around what you actually need.
          </p>
        </Reveal>
        
        <Reveal delay={360}>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/discovery" className="rg-btn bg-white! border-white! text-black! hover:bg-(--rg-accent)! hover:border-(--rg-accent)! hover:text-white! font-medium">
              <span>Pre-Mobilisation Form</span><span className="arrow">→</span>
            </Link>
            <Link href={secondaryBtn.href} className="rg-btn border-white/50! text-white! hover:bg-white! hover:text-black! font-medium">
              <span>{secondaryBtn.label}</span><span className="arrow">→</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
