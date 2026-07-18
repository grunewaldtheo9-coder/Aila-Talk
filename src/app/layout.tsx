import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Aila Talk — Communities, Teams & AI, Together",
  description:
    "Aila Talk is the next-generation communication ecosystem by Aila Company Solutions — Discord-style communities, professional collaboration, secure conversations, voice, video, and AI in one platform.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="min-h-screen bg-aila-bg font-sans">{children}</body>
    </html>
  );
}
