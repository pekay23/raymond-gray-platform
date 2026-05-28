export interface ServiceAreaConfig {
  label: string;
  title: string;
  kicker: string;
  keywords: string[];
  accent: string;
  iconName: string;
  description: string;
}

export const SERVICE_AREA_CONFIGS: Record<string, ServiceAreaConfig> = {
  engineering: {
    label: "Engineering & Technical",
    title: "Engineering & Technical",
    kicker: "Hard Services",
    keywords: [
      "engineering", "m&e", "mechanical", "electrical", "plumbing", "generator", "repair",
      "bms", "hvac", "air", "cooling", "ac", "ventilation", "control", "temperature",
      "energy", "power", "solar", "battery", "electricity", "grid", "ups"
    ],
    accent: "blue",
    iconName: "wrench",
    description: "Technical, energy, and building management systems",
  },
  facilities: {
    label: "Facilities & Workplace",
    title: "Facilities & Workplace",
    kicker: "Soft Services",
    keywords: [
      "hospitality", "clean", "catering", "event", "canteen", "coffee", "janitor", "waste", "sanitization",
      "workplace", "office", "relocation", "desk", "furniture", "space", "fitout", "chair"
    ],
    accent: "violet",
    iconName: "coffee",
    description: "Workplace support and hospitality services",
  },
  security: {
    label: "Security & Safety",
    title: "Security & Safety",
    kicker: "Protection & Compliance",
    keywords: [
      "security", "guard", "cctv", "access", "patrol", "gate", "lock", "perimeter", "intrusion",
      "fire", "safety", "alarm", "drill", "smoke", "emergency", "hazard", "extinguisher"
    ],
    accent: "emerald",
    iconName: "shield",
    description: "Physical security, fire, and safety compliance",
  },
};

export type ServiceAreaSlug = keyof typeof SERVICE_AREA_CONFIGS;
