import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pièce Directe | CRM",
  description: "Gestion commerciale et suivi des partenaires automobiles.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
