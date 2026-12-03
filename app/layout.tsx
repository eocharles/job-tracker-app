import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";

const heading = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-heading" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "JobTrail",
  description:
    "Track every job application — company, role, status, next step and follow-ups — in one place.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full ${heading.variable} ${body.variable}`}>
      <body className="min-h-full bg-mist font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
