import "./globals.css";

import type { Metadata } from "next";

import { AppProviders } from "./providers";

export const metadata: Metadata = {
  title: {
    default: "Psicorei",
    template: "%s · Psicorei",
  },
  description: "Tu acompañante personal de bienestar",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
