/** ── PUBLIC SITE TWEAK PANEL ──────────────────────────
 *  Change these values to switch fonts and backgrounds
 *  on the public marketing site. Save and reload.
 *  ──────────────────────────────────────────────────── */

export const PUBLIC_FONT = "avenir" as const;
//  Options: "avenir" | "lato" | "montserrat" | "montserrat-alt"

export const PUBLIC_BG = "tinted" as const;
//  Options: "neutral" | "tinted" | "warm" | "both"

export type PublicFont = typeof PUBLIC_FONT;
export type PublicBg = typeof PUBLIC_BG;
