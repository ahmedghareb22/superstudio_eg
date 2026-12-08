import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/admin/Toast";
import "../globals.css";

const display = Inter({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const arabicFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "لوحة الإدارة | Super Studio EG",
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  colorScheme: "dark",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`dark ${display.variable} ${arabicFont.variable}`}
    >
      <body className="bg-bg text-text min-h-dvh">
        <div aria-hidden="true" className="ink-grain" />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
