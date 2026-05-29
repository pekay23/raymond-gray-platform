"use client";

import React from "react";

export interface IdCardData {
  name: string;
  position: string;
  division: string;
  companyName: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  photoSrc: string | null;
  expiresAt?: string | null;
  showExpiry?: boolean;
}

interface IdCardFrontProps {
  data: IdCardData;
  scale?: number; // 1 = screen preview, 3 = print quality
}

// CR80: 86mm × 54mm. At 96dpi screen: 325×204px. We scale up for rendering.
const BASE_W = 325;
const BASE_H = 204;

export const IdCardFront = React.forwardRef<HTMLDivElement, IdCardFrontProps>(
  ({ data, scale = 1 }, ref) => {
    const w = BASE_W * scale;
    const h = BASE_H * scale;
    const s = (n: number) => Math.round(n * scale); // scale helper

    const styles: Record<string, React.CSSProperties> = {
      card: {
        position: "relative",
        width: w,
        height: h,
        borderRadius: s(12),
        overflow: "hidden",
        backgroundColor: "#1B314C", // Official Navy
        fontFamily: "'Gotham', 'Montserrat', 'Avenir Next', sans-serif",
        flexShrink: 0,
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      },
      // Watermark using the provided PNG logo
      watermark: {
        position: "absolute",
        inset: 0,
        backgroundImage: `url("/images/logos/RaymondgraylogoNoTextNoBG.png")`,
        backgroundRepeat: "no-repeat",
        // TO SHIFT WATERMARK: Adjust backgroundPosition (e.g., "center center", "center right", or exact pixels)
        backgroundPosition: "100% center", 
        // TO RESIZE WATERMARK: Adjust backgroundSize (e.g., "50%", "80%", or "contain")
        backgroundSize: "100%",
        // TO ADJUST VISIBILITY: Change opacity (e.g., 0.05 is lighter, 0.2 is darker)
        opacity: 0.09, 
        pointerEvents: "none",
      },
      // Left column
      leftCol: {
        position: "absolute",
        left: s(10),
        top: s(10),
        bottom: s(10),
        width: s(105),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      },
      photoFrame: {
        // TO REDUCE/INCREASE PASSPORT PHOTO SIZE: 
        // Adjust the width and height values below. 
        // For example, to make it smaller, try: width: s(75), height: s(92)
        width: s(100),
        height: s(100),
        borderRadius: s(8),
        backgroundColor: "#e8ecf0",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: `${s(3)}px solid white`,
        flexShrink: 0,
      },
      photoPlaceholder: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: s(4),
      },
      photoPlaceholderText: {
        fontSize: s(7),
        fontWeight: 700,
        color: "#7f8c8d",
        textAlign: "center" as const,
        lineHeight: 1.2,
        letterSpacing: "0.05em",
      },
      logoBox: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        padding: `0 ${s(8)}px`,
      },
      // Right column
      rightCol: {
        position: "absolute",
        left: s(122),
        right: s(28),
        top: s(10),
        bottom: s(10),
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "flex-end",
      },
      topInfo: {
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: s(1),
        width: "100%",
        textAlign: "right",
      },
      companyName: {
        color: "white",
        fontSize: s(10),
        fontWeight: 400,
        lineHeight: 1.3,
      },
      division: {
        color: "white",
        fontSize: s(10),
        fontWeight: 400,
        lineHeight: 1.3,
      },
      position: {
        color: "white",
        fontSize: s(12),
        fontWeight: 800,
        letterSpacing: "0.04em",
        textTransform: "uppercase" as const,
        marginTop: s(2),
        textAlign: "right",
      },
      staffName: {
        color: "#C95B55", // Official Coral
        fontSize: s(18),
        fontWeight: 900,
        fontStyle: "italic",
        lineHeight: 1.15,
        marginTop: s(4),
        textAlign: "right",
        display: "block",
      },
      divider: {
        height: 1,
        width: "100%",
        backgroundColor: "rgba(255,255,255,0.3)",
        margin: `${s(6)}px 0`,
      },
      contactBlock: {
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: s(3),
        width: "100%",
      },
      contactLine: {
        color: "rgba(255,255,255,0.92)",
        fontSize: s(9),
        textAlign: "right" as const,
        lineHeight: 1.3,
      },
      contactLineUnderline: {
        color: "rgba(255,255,255,0.92)",
        fontSize: s(9),
        textAlign: "right" as const,
        lineHeight: 1.3,
        textDecoration: "underline",
      },
    };

    return (
      <div ref={ref} style={styles.card}>
        {/* Watermark pattern */}
        <div style={styles.watermark} />

        {/* Left column: photo + logo */}
        <div style={styles.leftCol}>
          <div style={styles.photoFrame}>
            {data.photoSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={data.photoSrc}
                alt={`Staff photo of ${data.name}`}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <div style={styles.photoPlaceholder}>
                {/* Silhouette SVG */}
                <svg
                  width={s(40)}
                  height={s(50)}
                  viewBox="0 0 40 50"
                  fill="none"
                >
                  <circle cx="20" cy="14" r="10" fill="#9fb0bb" />
                  <ellipse cx="20" cy="40" rx="16" ry="12" fill="#9fb0bb" />
                </svg>
                <span style={styles.photoPlaceholderText}>
                  PASSPORT{"\n"}PHOTO
                </span>
              </div>
            )}
          </div>

          {/* RG Logo */}
          <div style={styles.logoBox}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logos/raymond-gray-logoNoBG.png"
              alt="Raymond Gray Logo"
              style={{ 
                width: "100%", 
                padding: s(12),
                height: "auto", 
                maxWidth: "none",
                objectFit: "contain" 
              }}
              crossOrigin="anonymous"
            />
          </div>
        </div>

        {/* Right column: company details + name + contacts */}
        <div style={styles.rightCol}>
          <div style={styles.topInfo}>
            <span style={styles.companyName}>{data.companyName}</span>
            <span style={styles.division}>{data.division}</span>
            <span style={styles.position}>{data.position}</span>
          </div>

          <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <span style={styles.staffName}>{data.name}</span>
            <div style={styles.divider} />
            <div style={styles.contactBlock}>
              <span style={styles.contactLine}>{data.phone}</span>
              <span style={styles.contactLineUnderline}>{data.email}</span>
              <span style={styles.contactLineUnderline}>{data.website}</span>
              <span style={styles.contactLine}>{data.address}</span>
              {data.showExpiry && data.expiresAt && (
                <span style={{ ...styles.contactLine, color: "#C95B55", fontWeight: 700, marginTop: s(2) }}>
                  Valid until: {new Date(data.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

IdCardFront.displayName = "IdCardFront";
