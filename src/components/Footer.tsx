import Link from "next/link";

const footerLinks = [
  {
    title: "Services",
    links: [
      { href: "/services/ifm", label: "Integrated Facility Management" },
      { href: "/services/engineering", label: "Technical Services" },
      { href: "/services/workplace", label: "Workplace Support" },
      { href: "/services/hospitality", label: "Hospitality & Housekeeping" },
      { href: "/services/vehicle-repairs", label: "EV & Automotive" },
      { href: "/services/specialist", label: "Specialist & Bespoke" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/services", label: "All Services" },
      { href: "/portfolio", label: "Portfolio" },
      { href: "/updates", label: "Updates" },
      { href: "/faqs", label: "FAQs" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Portals",
    links: [
      { href: "/client/dashboard", label: "Client Portal" },
      { href: "/technician/dashboard", label: "Technician Access" },
      { href: "/admin/dashboard", label: "Admin Dashboard" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="rg-foot relative z-20">
      <div className="rg-foot-grid">
        <div>
          <div className="flex items-center mb-8" style={{ height: '48px' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src="/images/logos/RaymondgraylogoNoBG.png" 
              alt="Raymond Gray" 
              className="object-contain brightness-0 invert opacity-80"
              style={{
                height: '100%',
                width: 'auto',
                transform: 'scale(2.2)', /* ADJUSTMENT: Increase or decrease this value (e.g. 1.5, 2.5) to change the visual size of the logo */
                transformOrigin: 'left center',
                padding: '8px 0',
              }}
            />
          </div>
          <p className="rg-foot-big">The difference is in the <em>detail</em>.</p>
          <p className="rg-body">
            Integrated facility management, technical engineering, hospitality, automotive, and bespoke estate support for Ghana and beyond.
          </p>
        </div>

        {footerLinks.map((section) => (
          <div key={section.title}>
            <h3>{section.title}</h3>
            <ul>
              {section.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="rg-foot-bottom">
        <span>Raymond Gray Limited</span>
        <span>Accra, Ghana</span>
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/terms">Terms of Service</Link>
        <span>{new Date().getFullYear()} · All rights reserved</span>
      </div>
    </footer>
  );
}
