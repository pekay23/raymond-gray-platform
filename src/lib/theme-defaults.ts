export interface ThemeToken {
  cssVar: string;
  label: string;
  defaultValue: string;
}

export interface ThemeGroup {
  id: string;
  label: string;
  description: string;
  tokens: ThemeToken[];
}

export const THEME_GROUPS: ThemeGroup[] = [
  {
    id: "sidebar",
    label: "Sidebar",
    description: "Navigation panel background, borders, and text",
    tokens: [
      { cssVar: "--color-shell", label: "Background", defaultValue: "#09090b" },
      { cssVar: "--color-shell-border", label: "Border", defaultValue: "#27272a" },
      { cssVar: "--color-shell-muted", label: "Muted Text", defaultValue: "#a1a1aa" },
    ],
  },
  {
    id: "content",
    label: "Content Area",
    description: "Main content background, cards, and text",
    tokens: [
      { cssVar: "--color-content", label: "Background", defaultValue: "#fafafa" },
      { cssVar: "--color-content-card", label: "Card", defaultValue: "#ffffff" },
      { cssVar: "--color-content-border", label: "Border", defaultValue: "#e4e4e7" },
      { cssVar: "--color-content-text", label: "Text", defaultValue: "#18181b" },
      { cssVar: "--color-content-muted", label: "Muted Text", defaultValue: "#71717a" },
    ],
  },
  {
    id: "accents",
    label: "Portal Accents",
    description: "Accent color for each portal role",
    tokens: [
      { cssVar: "--color-accent-admin", label: "Admin", defaultValue: "#3b82f6" },
      { cssVar: "--color-accent-client", label: "Client", defaultValue: "#14b8a6" },
      { cssVar: "--color-accent-tech", label: "Technician", defaultValue: "#6366f1" },
    ],
  },
];

export const DEFAULT_THEME: Record<string, string> = {};
for (const group of THEME_GROUPS) {
  for (const token of group.tokens) {
    DEFAULT_THEME[token.cssVar] = token.defaultValue;
  }
}
