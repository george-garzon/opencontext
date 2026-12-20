import type { Metadata, Viewport } from "next";
import "./globals.css";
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
  themeColor: "#f8f9f5",
  width: "device-width",
  initialScale: 1,
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
