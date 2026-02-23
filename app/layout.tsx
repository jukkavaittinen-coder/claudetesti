import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EstateHub — Household & Asset Management",
  description: "Manage your properties, assets, staff, and more in one secure place.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
