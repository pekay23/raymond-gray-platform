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
    label: "M&E Engineering",
    title: "M&E Engineering",
    kicker: "Maintenance",
    keywords: ["engineering", "m&e", "mechanical", "electrical", "plumbing", "generator", "repair"],
    accent: "blue",
    iconName: "wrench",
    description: "Technical engineering service area",
  },
  hospitality: {
    label: "Hospitality",
    title: "Hospitality",
    kicker: "Soft Services",
    keywords: ["hospitality", "clean", "catering", "event", "canteen", "coffee", "janitor", "waste", "sanitization"],
    accent: "pink",
    iconName: "coffee",
    description: "Hospitality service area",
  },
  energy: {
    label: "Energy & Power",
    title: "Energy & Power",
    kicker: "Maintenance",
    keywords: ["energy", "power", "solar", "battery", "electricity", "grid", "ups", "generator"],
    accent: "green",
    iconName: "zap",
    description: "Energy and power service area",
  },
  bms: {
    label: "BMS & HVAC",
    title: "BMS & HVAC",
    kicker: "Maintenance",
    keywords: ["bms", "hvac", "air", "cooling", "ac", "ventilation", "control", "temperature"],
    accent: "amber",
    iconName: "bms",
    description: "Building systems service area",
  },
  safety: {
    label: "Fire & Safety",
    title: "Fire & Safety",
    kicker: "Compliance",
    keywords: ["fire", "safety", "alarm", "drill", "smoke", "emergency", "hazard", "extinguisher"],
    accent: "red",
    iconName: "flame",
    description: "Fire and safety service area",
  },
  security: {
    label: "Security",
    title: "Security",
    kicker: "Protection",
    keywords: ["security", "guard", "cctv", "access", "patrol", "gate", "lock", "perimeter", "intrusion"],
    accent: "emerald",
    iconName: "shield",
    description: "Security service area",
  },
  workplace: {
    label: "Workplace",
    title: "Workplace",
    kicker: "Support",
    keywords: ["workplace", "office", "relocation", "desk", "furniture", "space", "fitout", "chair"],
    accent: "violet",
    iconName: "briefcase",
    description: "Workplace service area",
  },
};

export type ServiceAreaSlug = keyof typeof SERVICE_AREA_CONFIGS;
