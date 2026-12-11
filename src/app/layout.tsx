import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Announcement } from "@/components/Announcement";
import { Footer } from "@/components/Footer";
import { GarmentDefs } from "@/components/Garment";
import { Header } from "@/components/Header";
import { MobileTabBar } from "@/components/MobileTabBar";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "just a — tees made yours", template: "%s · just a" },
  description: "Premium 250 GSM tees for him, soft crops for her, and a Design Studio to print your own front and back.",
};
export const viewport: Viewport = { themeColor: "#0A0A12" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const user = session ? { name: session.name, role: session.role } : null;
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen overflow-x-hidden bg-ink">
        <GarmentDefs />
        <Announcement />
        <Header user={user} />
        <main className="relative">{children}</main>
        <Footer />
        <MobileTabBar loggedIn={Boolean(user)} />
      </body>
    </html>
  );
}
