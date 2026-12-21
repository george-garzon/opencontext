import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
const OpenRunde = localFont({
  src: [
    {
      path: "./fonts/open-runde/OpenRunde-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/open-runde/OpenRunde-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/open-runde/OpenRunde-Semibold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/open-runde/OpenRunde-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-open-runde",
  display: "swap",
});
import "./globals.css";
import "./design-system.css";
export const metadata: Metadata = {
  title: "OpenContext — One memory. Every AI.",
  description:
    "Your AI should remember. Carry project knowledge between coding tools with a free, open-source, local-first macOS memory app.",
  openGraph: {
    title: "OpenContext — Your AI should remember.",
    description:
      "One memory. Every AI. Project knowledge, privately on your Mac.",
    type: "website",
  },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={OpenRunde.variable} data-appearance="day">
      <body>{children}</body>
    </html>
  );
}
