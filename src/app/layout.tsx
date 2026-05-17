import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import { avenirNext, lato, montserrat, montserratAlt, yuGothic } from "@/lib/fonts";

import "./globals.css";
import { Providers } from "@/components/Providers";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["opsz", "SOFT"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-public-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://raymond-gray.netlify.app'),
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
    url: "https://raymond-gray.netlify.app",
    title: "Raymond Gray | Integrated Facilities Management",
    description: "Seamless soft and hard facility services for corporate, residential, and institutional clients across Ghana.",
    siteName: "Raymond Gray",
    images: [
      {
      url: "/images/heros/hero-home.webp",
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
    images: ["/images/heros/hero-home.webp"],
  },
  icons: {
    icon: [
      { url: '/favicon-32x32.webp', sizes: '32x32', type: 'image/webp' },
      { url: '/favicon-16x16.webp', sizes: '16x16', type: 'image/webp' },
      { url: '/favicon.ico' },
    ],
    apple: [
      { url: '/apple-touch-icon.webp', sizes: '180x180', type: 'image/webp' },
    ],
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "relative",
        inter.variable,
        fraunces.variable,
        mono.variable,
        avenirNext.variable,
        lato.variable,
        montserrat.variable,
        montserratAlt.variable,
        yuGothic.variable,
      )}
    >
      <body className="min-h-screen relative bg-background font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-9999 focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-lg focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Providers>
          {children}
          <Toaster position="top-center" richColors />
          <SpeedInsights />
          <Analytics />
        </Providers>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Raymond Gray",
              url: "https://www.raymondgray.com",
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
