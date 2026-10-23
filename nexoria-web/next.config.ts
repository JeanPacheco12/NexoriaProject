import type { NextConfig } from "next";

const withPWA = require("@ducanh2912/next-pwa").default({
  dest: "public",
  sw: "sw",
  disable: process.env.NODE_ENV === "development",
  manifest: {
    id: "/",
    name: "NEXORIA",
    short_name: "NEXORIA",
    description: "Plataforma inteligente para la administración de condominios y residenciales.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2563EB",
    orientation: "portrait-primary",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  },
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/.*\/api\/.*$/,
      handler: "NetworkFirst",
      options: {
        cacheName: "nexoria-api-cache",
        expiration: { maxEntries: 100, maxAgeSeconds: 60 },
      },
    },
  ],
});

const nextConfig: NextConfig = {};

export default withPWA(nextConfig);