import Link from "next/link";
import styles from "./main-advertisement.module.css";

const VEHICLE_URL = "https://vehicleservices.raymond-gray.org/";
const REMOTE_URL = "https://remotesupport.raymond-gray.org/";

const services = [
  { id: "vehicle-repairs", number: "01", title: "Vehicle repairs", label: "Vehicle care & maintenance", description: "From routine servicing and diagnostics to mechanical and electrical repairs, get practical vehicle support where it is safe and suitable to carry out the work.", image: "/images/marketing/vehicle-repair.webp", alt: "Illustrative technician inspecting an elevated vehicle", points: ["On-demand servicing & repair", "Vehicle diagnostics, inspections & EV/hybrid enquiries", "Roadside assistance & workshop referral"], href: VEHICLE_URL, action: "Visit Vehicle Services" },
  { id: "engineering", number: "02", title: "Engineering", label: "Industrial engineering services", description: "Discuss engineering requirements, technical assessments and maintenance planning for your assets and operations. We will help identify the appropriate technical next steps.", image: "/images/heros/hero-engineering.webp", alt: "Illustrative industrial engineer inspecting equipment", points: ["Engineering consultation", "Asset assessment & maintenance planning", "Specialist technical enquiries"], href: "/contact", action: "Discuss your requirements" },
  { id: "technical-services", number: "03", title: "Technical services", label: "Reliable building systems", description: "Engineering-led maintenance and technical support for building systems, from mechanical and electrical infrastructure to automation and compliance.", image: "/images/heros/hero-technical.webp", alt: "Illustrative technical infrastructure and equipment", points: ["HVAC, mechanical & electrical", "Plumbing, fire safety & building automation", "Asset lifecycle & technical consultancy"], href: "/services/engineering", action: "Explore Technical Services" },
];

export function MainAdvertisement({ catalog = false }: { catalog?: boolean }) {
  return (
    <div className={styles.wrap}>
      <section className={styles.hero} aria-labelledby="advertisement-title">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><span /> RAYMOND GRAY / GHANA</p>
            <h1 id="advertisement-title">{catalog ? <>Find the right<br />technical service.</> : <>Vehicle repairs.<br />Engineering.<br /><em>Technical services.</em></>}</h1>
            <p className={styles.lede}>Practical technical support for vehicles, equipment and the systems that keep your business moving.</p>
            <div className={styles.actions}>
              <a href={VEHICLE_URL} className={styles.primary}>Find vehicle services <span aria-hidden="true">↗</span></a>
              <Link href="/contact" className={styles.secondary}>Make an enquiry <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <div className={styles.heroMedia}>
            {/* Existing marketing photography, not a claim of facility ownership. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/heros/automotive.webp" alt="Illustrative automotive service inspection" fetchPriority="high" />
            <div className={styles.mediaCaption}><span>VEHICLE CARE & MAINTENANCE</span><span>ILLUSTRATIVE SERVICE IMAGE</span></div>
          </div>
        </div>
        <nav className={styles.serviceNav} aria-label="Core services">
          {services.map(s => <a key={s.id} href={`#${s.id}`}><span>{s.number}</span><strong>{s.title}</strong><span aria-hidden="true">↓</span></a>)}
        </nav>
      </section>
      <section className={styles.section} aria-labelledby="services-heading">
        <div className={styles.sectionHead}>
          <p className={styles.kicker}><span /> WHAT WE DO</p>
          <h2 id="services-heading">Technical expertise.<br /><em>Real-world needs.</em></h2>
          <p>Three core service areas. Start with the one that matches your requirement.</p>
        </div>
        <div className={styles.cards}>
          {services.map(s => (
            <article className={styles.card} key={s.id} id={s.id}>
              <div className={styles.cardMedia}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image} alt={s.alt} loading="lazy" decoding="async" />
                <span>{s.number} / 03</span>
              </div>
              <div className={styles.cardBody}>
                <p className={styles.cardLabel}>{s.label}</p>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                <ul>{s.points.map(point => <li key={point}>{point}</li>)}</ul>
                <Link href={s.href} className={styles.cardLink}>{s.action}<span aria-hidden="true">{s.href.startsWith("https:") ? "↗" : "→"}</span></Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className={styles.process} aria-labelledby="process-heading">
        <div><p className={styles.kicker}><span /> VEHICLE SERVICE JOURNEY</p><h2 id="process-heading">Service that meets<br />you where you are.</h2><p>Home, workplace or another suitable location. If repair on site isn’t safe or feasible, we can discuss the appropriate workshop or recovery options.</p><a href={VEHICLE_URL} className={styles.primary}>Explore vehicle services <span aria-hidden="true">↗</span></a></div>
        <ol>
          <li><span>01</span><div><h3>Tell us what you need</h3><p>Describe the vehicle issue or service you require.</p></div></li>
          <li><span>02</span><div><h3>Assess & agree</h3><p>Discuss the work, location and any necessary next steps before proceeding.</p></div></li>
          <li><span>03</span><div><h3>Service or refer</h3><p>Arrange suitable attendance, or discuss workshop and recovery options when required.</p></div></li>
        </ol>
      </section>
      <section className={styles.divisions} aria-labelledby="divisions-heading">
        <div><p className={styles.kicker}><span /> RAYMOND GRAY GROUP</p><h2 id="divisions-heading">Explore our divisions.</h2><p>Specialist services and support, all from Raymond Gray.</p></div>
        <nav aria-label="Raymond Gray divisions">
          <a href={VEHICLE_URL}>Vehicle Services <span aria-hidden="true">↗</span></a>
          <a href="https://ifm.raymond-gray.org/">Integrated Facility Management <span aria-hidden="true">↗</span></a>
          <a href={REMOTE_URL}>Remote Support Services <span aria-hidden="true">↗</span></a>
        </nav>
      </section>
      <section className={styles.contact}>
        <div><p className={styles.eyebrow}><span /> LET’S TALK</p><h2>What needs to work better?</h2><p>Tell us about your vehicle, engineering or technical service requirement.</p></div>
        <div className={styles.actions}><Link href="/contact" className={styles.primary}>Make an enquiry <span aria-hidden="true">→</span></Link><a href="tel:+233551010108" className={styles.secondary}>+233 551 010 108</a></div>
      </section>
    </div>
  );
}
