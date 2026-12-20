
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "WolfPath CODA",
  description: "Independent NC State engineering CODA GPA calculator, grade planner and historical statistics from 2021–2026.",
  metadataBase: new URL("https://wolfpath-coda.vercel.app"),
  alternates: { canonical: "/" },
  openGraph: {
    title: "WolfPath CODA",
    description: "Plan your CODA GPA and compare historical engineering program statistics.",
    type: "website",
    url: "/"
  }
};

export default function RootLayout({
  children
}: {
  children: ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}