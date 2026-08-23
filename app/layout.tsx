import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LifeOS — Your AI Life Operating System",
    template: "%s — LifeOS",
  },
  description:
    "Ek AI-powered personal life operating system jo aapki poori life ko ek jagah manage kare — goals, habits, finances, decisions aur mental clarity.",
};

export const viewport: Viewport = {
  themeColor: "#0f0f1a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
