import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "NEXORIA",
  description:
    "Plataforma inteligente para la administración de condominios y residenciales.",
  applicationName: "NEXORIA",
  manifest: "/manifest.json",
  themeColor: "#2563EB",
  icons: [
    { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png", rel: "icon" },
    { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png", rel: "icon" },
    { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png", rel: "apple-touch-icon" },
  ],
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NEXORIA",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
