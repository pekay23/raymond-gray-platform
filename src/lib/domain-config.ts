export interface DomainConfig {
  label: string;
  title: string;
  kicker: string;
  keywords: string[];
  accent: string;
  iconName: string;
  description: string;
}

export const DOMAIN_CONFIGS: Record<string, DomainConfig> = {
  engineering: {
    label: "M&E Engineering",
    title: "M&E Engineering",
    kicker: "Maintenance Service",
    keywords: ["engineering", "m&e", "mechanical", "electrical", "plumbing", "generator", "repair"],
    accent: "blue",
    iconName: "wrench",
    description: "Technical engineering services dashboard",
  },
  hospitality: {
    label: "Hospitality",
    title: "Hospitality",
    kicker: "Soft Services",
    keywords: ["hospitality", "clean", "catering", "event", "canteen", "coffee", "janitor", "waste", "sanitization"],
    accent: "pink",
    iconName: "coffee",
    description: "Hospitality services dashboard",
  },
  energy: {
    label: "Energy & Power",
    title: "Energy & Power",
    kicker: "Maintenance Service",
    keywords: ["energy", "power", "solar", "battery", "electricity", "grid", "ups", "generator"],
    accent: "green",
    iconName: "zap",
    description: "Energy management dashboard",
  },
  bms: {
    label: "BMS & HVAC",
    title: "BMS & HVAC",
    kicker: "Maintenance Service",
    keywords: ["bms", "hvac", "air", "cooling", "ac", "ventilation", "control", "temperature"],
    accent: "amber",
    iconName: "bms",
    description: "Building management systems dashboard",
  },
  safety: {
    label: "Fire & Safety",
    title: "Fire & Safety",
    kicker: "Maintenance Service",
    keywords: ["fire", "safety", "alarm", "drill", "smoke", "emergency", "hazard", "extinguisher"],
    accent: "red",
    iconName: "flame",
    description: "Safety and compliance dashboard",
  },
  security: {
    label: "Security",
    title: "Security",
    kicker: "Asset Protection",
    keywords: ["security", "guard", "cctv", "access", "patrol", "gate", "lock", "perimeter", "intrusion"],
    accent: "emerald",
    iconName: "shield",
    description: "Security services dashboard",
  },
  workplace: {
    label: "Workplace",
    title: "Workplace",
    kicker: "Management Support",
    keywords: ["workplace", "office", "relocation", "desk", "furniture", "space", "fitout", "chair"],
    accent: "violet",
    iconName: "briefcase",
    description: "Workplace services dashboard",
  },
};

export type DomainSlug = keyof typeof DOMAIN_CONFIGS;
