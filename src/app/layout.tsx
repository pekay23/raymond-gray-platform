import type { Metadata } from "next";
import { Outfit, Geist } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  metadataBase: new URL('https://raymond-gray.netlify.app'),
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
        url: "/hero-home.jpg",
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
    images: ["/hero-home.jpg"],
  },
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180' },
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
    <html lang="en" suppressHydrationWarning className={cn("font-sans", geist.variable)}>
      <body className={`${geist.variable} font-sans bg-background text-foreground antialiased`}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-9999 focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-lg focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Providers>
          {children}
          <Toaster position="top-center" richColors />
        </Providers>
      </body>
    </html>
  );
}
