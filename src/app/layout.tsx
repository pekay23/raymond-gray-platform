import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";

import "./globals.css";
import { Providers } from "@/components/Providers";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
// Registers /sw.js. In the old webpack-wrapper setup `withSerwistInit` injected this
// automatically; Serwist configurator mode requires it explicitly.
import { SerwistProvider } from "@serwist/next/react";

/**
 * Brand typeface — Gotham (self-hosted woff2), per the Raymond Gray brand
 * guidelines. Bold/Black for headings & wordmark; Book for body. Gotham ships
 * weights 300/400/500/700/800 — there is no 600, so don't rely on it.
 * Montserrat (geometric, the guideline-approved equivalent) is the fallback.
 */
const gothamDisplay = localFont({
  src: [
    { path: "./fonts/Gotham-Light.woff2", weight: "300", style: "normal" },
    { path: "./fonts/Gotham-Book.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Gotham-BookItalic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/Gotham-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Gotham-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/Gotham-Black.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
  fallback: ["Montserrat", "Helvetica Neue", "Arial", "sans-serif"],
});

const gothamBody = localFont({
  src: [
    { path: "./fonts/Gotham-Light.woff2", weight: "300", style: "normal" },
    { path: "./fonts/Gotham-Book.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Gotham-BookItalic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/Gotham-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Gotham-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
  fallback: ["Montserrat", "Helvetica Neue", "Arial", "sans-serif"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-public-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.raymond-gray.org'),
  title: {
    default: "Raymond Gray | Integrated Facilities Management Solutions in Ghana",
    template: "%s | Raymond Gray"
  },
  description: "Seamless soft and hard facility services for corporate, residential, and institutional clients. Engineering, construction finishing, and IFM solutions.",
  keywords: ["facility management", "IFM", "Ghana", "building maintenance", "engineering services", "construction finishing", "vehicle repairs", "soft services", "hard services"],
  authors: [{ name: "Raymond Gray" }],
  creator: "Raymond Gray",
  openGraph: {
    type: "website",
    locale: "en_GH",
    url: "https://www.raymond-gray.org",
    title: "Raymond Gray | Integrated Facilities Management",
    description: "Seamless soft and hard facility services for corporate, residential, and institutional clients across Ghana.",
    siteName: "Raymond Gray",
    images: [
      {
      url: "/images/logos/Raymondgraylogo169.png",
        width: 1200,
        height: 630,
        alt: "Raymond Gray Facilities Management",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Raymond Gray | Integrated Facilities Management",
    description: "Seamless soft and hard facility services for corporate, residential, and institutional clients across Ghana.",
    images: ["/images/logos/Raymondgraylogo169.png"],
  },
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

import { BackToTop } from "@/components/BackToTop";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("relative overflow-x-hidden", gothamDisplay.variable, gothamBody.variable, mono.variable)}
    >
      <body className="min-h-screen relative bg-background font-sans antialiased overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-9999 focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-lg focus:shadow-lg"
        >
          Skip to main content
        </a>
        <SerwistProvider swUrl="/sw.js" disable={process.env.NODE_ENV === "development"}>
          <Providers>
            {children}
            <Toaster position="top-center" richColors />
            <SpeedInsights />
            <Analytics />
          </Providers>
        </SerwistProvider>
        <BackToTop />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Raymond Gray",
              url: "https://www.raymond-gray.org",
              description: "Integrated facilities management, engineering, and vehicle services across Africa.",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Accra",
                addressCountry: "GH",
              },
            }),
          }}
        />
      </body>
    </html>
  );
}
