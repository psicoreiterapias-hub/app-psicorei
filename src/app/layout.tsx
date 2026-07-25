import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Psicorei Admin",
  description: "Panel de administración Psicorei",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
