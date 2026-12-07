import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../globals.css";

export const metadata: Metadata = {
  title: "Admin | Super Studio EG",
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminLayoutProps {
  children: ReactNode;
}

// TODO: Add authenticated admin shell; every protected admin page/action must still call requireAdmin() directly.
export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
