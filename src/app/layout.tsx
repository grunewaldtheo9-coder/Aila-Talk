import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/AuthContext";

export const metadata: Metadata = {
  title: "Aila Talk — by Aila Company Solutions",
  description:
    "Aila Talk is the next-generation communication ecosystem: Discord-style communities, professional collaboration, secure private conversations, voice, video, and AI — all in one platform.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-aila-bg text-aila-text antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
