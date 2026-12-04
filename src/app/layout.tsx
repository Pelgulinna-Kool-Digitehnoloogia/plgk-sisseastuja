import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/lexend";
import "lenis/dist/lenis.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Minu kooliteekond · Pelgulinna Kool",
  description:
    "Keritav lugu tulevasele 1. klassi õpilasele: milline on esimene kooliaasta Pelgulinna Koolis ja kuidas teekond hargneb digi- ja kunstisuunaks.",
  openGraph: {
    title: "Minu kooliteekond · Pelgulinna Kool",
    description:
      "Esimesest koolipäevast suunavalikuni. Keri alla ja vaata, milline on koolielu Pelgulinna Koolis.",
    locale: "et_EE",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="et">
      <body className="bg-white text-pg-ink antialiased">{children}</body>
    </html>
  );
}
