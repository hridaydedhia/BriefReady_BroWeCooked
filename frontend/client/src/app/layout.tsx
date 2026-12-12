import type { Metadata } from "next";
import { Caveat, Inter } from "next/font/google";
import "./globals.css";
import { ClientStoreProvider } from "@/hooks/useClientStore";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { MidnightToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BriefReady · Executive Client & Specialist Workspace",
  description:
    "Unified enterprise collaboration platform for structured briefs, clarifications, specialist matching, milestones, and visual reviews.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`light ${inter.variable} ${caveat.variable}`}>
      <body className="min-h-screen font-sans antialiased bg-[var(--br-bg)] text-[var(--br-text)] selection:bg-[var(--br-accent)]/20">
        <ClientStoreProvider>
          <ThemeProvider>
            <TooltipProvider delayDuration={200}>
              <MidnightToastProvider>{children}</MidnightToastProvider>
            </TooltipProvider>
          </ThemeProvider>
        </ClientStoreProvider>
      </body>
    </html>
  );
}
