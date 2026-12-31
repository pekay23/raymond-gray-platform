import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "@prisma/adapter-pg", "pg"],
  experimental: {
    agentUpgrade: "security",
  },
  allowedDevOrigins: ["192.168.8.173", "192.168.100.218", "192.168.8.202", "192.168.8.48", "192.168.8.77"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i0.wp.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "media.gettyimages.com",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/staff/dashboard", destination: "/staff", permanent: false },
      {
        source: '/services/vehicle-repairs/:path*',
        destination: 'https://vehicleservices.raymond-gray.org/:path*',
        permanent: true,
      },
      {
        source: '/services/vehicle-repairs',
        destination: 'https://vehicleservices.raymond-gray.org',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(self)" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' data: https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://i0.wp.com https://images.unsplash.com https://media.gettyimages.com https://www.transparenttextures.com https://*.basemaps.cartocdn.com https://cartodb-basemaps-a.global.ssl.fastly.net https://cartodb-basemaps-b.global.ssl.fastly.net https://cartodb-basemaps-c.global.ssl.fastly.net https://cartodb-basemaps-d.global.ssl.fastly.net https://unpkg.com",
              "connect-src 'self' https://cdn.jsdelivr.net https://photon.komoot.io https://*.basemaps.cartocdn.com https://cartodb-basemaps-a.global.ssl.fastly.net https://cartodb-basemaps-b.global.ssl.fastly.net https://cartodb-basemaps-c.global.ssl.fastly.net https://cartodb-basemaps-d.global.ssl.fastly.net",
              "frame-src 'none'",
              "frame-ancestors 'none'",
              "worker-src 'self' blob:",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              isDev ? "" : "upgrade-insecure-requests",
            ].filter(Boolean).join("; "),
          },
        ],
      },
    ];
  },
};

// Serwist runs as a separate `serwist build` step (see serwist.config.js) instead of
// wrapping this config. The old `withSerwistInit` wrapper injected a webpack config,
// which forced `next build --webpack` and blocked Turbopack.
export default nextConfig;
