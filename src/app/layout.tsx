import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Stater — Giving made effortless",
  description:
    "Pay your tithes and offerings, and give to church projects. Stater makes faithful giving as easy as a tap.",
};

export const viewport: Viewport = {
  themeColor: "#0ba071",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const dark = user?.theme === "DARK";
  return (
    <html lang="en" className={`${inter.variable} ${dark ? "dark" : ""}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
