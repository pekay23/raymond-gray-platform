"use client";

import React from "react";

interface IdCardBackProps {
  website?: string;
  scale?: number;
}

const BASE_W = 325;
const BASE_H = 204;

export const IdCardBack = React.forwardRef<HTMLDivElement, IdCardBackProps>(
  ({ website = "WWW.RAYMONDGRAY.COM", scale = 1 }, ref) => {
    const w = BASE_W * scale;
    const h = BASE_H * scale;
    const s = (n: number) => Math.round(n * scale);

    const NAVY = "#1B314C"; // Official Navy
    const CORAL = "#C95B55"; // Official Coral

    const styles: Record<string, React.CSSProperties> = {
      card: {
        position: "relative",
        width: w,
        height: h,
        borderRadius: s(12),
        overflow: "hidden",
        display: "flex",
        fontFamily: "'Gotham', 'Montserrat', 'Avenir Next', sans-serif",
        flexShrink: 0,
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      },
      leftHalf: {
        width: "50%",
        height: "100%",
        backgroundColor: NAVY,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      },
      rightHalf: {
        width: "50%",
        height: "100%",
        backgroundColor: CORAL,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: s(10), // slight adjust for text centering
      },
      rgText: {
        color: NAVY,
        fontSize: s(22), // DEV NOTE: Adjust fontSize here to change the size of the text
        fontWeight: 700, // DEV NOTE: Adjust fontWeight here (e.g., 700, 800) to change thickness
        letterSpacing: "0.06em",
        textAlign: "center" as const,
        lineHeight: 1.1,
        textTransform: "uppercase" as const,
      },
      websiteContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: s(26),
        display: "flex",
      },
      websiteHalfLeft: {
        width: "50%",
        height: "100%",
        overflow: "hidden",
        position: "relative",
      },
      websiteHalfRight: {
        width: "50%",
        height: "100%",
        overflow: "hidden",
        position: "relative",
      },
      websiteTextLeft: {
        position: "absolute",
        left: 0,
        width: w,
        textAlign: "center",
        color: CORAL,
        fontSize: s(7),
        fontWeight: 600,
        letterSpacing: "0.18em",
        textTransform: "uppercase" as const,
        lineHeight: `${s(26)}px`,
      },
      websiteTextRight: {
        position: "absolute",
        left: -w / 2,
        width: w,
        textAlign: "center",
        color: NAVY,
        fontSize: s(7),
        fontWeight: 600,
        letterSpacing: "0.18em",
        textTransform: "uppercase" as const,
        lineHeight: `${s(26)}px`,
      },
    };

    return (
      <div ref={ref} style={styles.card}>
        {/* Left navy half */}
        <div style={styles.leftHalf}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logos/RaymondgraylogoNoTextNoBG.png"
            alt="Raymond Gray Logo"
            crossOrigin="anonymous"
            style={{
              width: s(300), // DEV NOTE: Adjust width here to scale the back logo
              height: "auto",
              maxWidth: "none", // Overrides Tailwind's default max-width: 100% on images
              opacity: 0.9,
            }}
          />
        </div>

        {/* Right coral half */}
        <div style={styles.rightHalf}>
          <div style={styles.rgText}>
            RAYMOND{"\n"}GRAY
          </div>
        </div>

        {/* Website bar spanning full width split identically */}
        <div style={styles.websiteContainer}>
          <div style={styles.websiteHalfLeft}>
            <span style={styles.websiteTextLeft}>{website}</span>
          </div>
          <div style={styles.websiteHalfRight}>
            <span style={styles.websiteTextRight}>{website}</span>
          </div>
        </div>
      </div>
    );
  }
);

IdCardBack.displayName = "IdCardBack";
