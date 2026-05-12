import Link from "next/link";

const footerLinks = [
  {
    title: "Services",
    links: [
      { href: "/services/ifm", label: "Integrated Facility Management" },
      { href: "/services/engineering", label: "Technical Services" },
      { href: "/services/workplace", label: "Workplace Support" },
      { href: "/services/hospitality", label: "Hospitality & Housekeeping" },
      { href: "/services/construction", label: "Specialist & Bespoke" },
      { href: "/services/vehicle-repairs", label: "EV & Automotive" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/", label: "Homepage" },
      { href: "/about", label: "About" },
      { href: "/portfolio", label: "Portfolio" },
      { href: "/discovery", label: "Discovery Feed" },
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
    <footer className="rg-foot">
      <div className="rg-foot-grid">
        <div>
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
        <span>{new Date().getFullYear()} · All rights reserved</span>
      </div>
    </footer>
  );
}
