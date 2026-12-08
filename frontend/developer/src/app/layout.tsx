import type { Metadata } from "next";
import { Caveat, Inter } from "next/font/google";
import "./globals.css";
import { DeveloperStoreProvider } from "@/hooks/useDeveloperStore";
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
  title: "BriefReady · Developer & Specialist Portal",
  description:
    "Executive specialist workspace for reviewing structured briefs, submitting verified proposals, managing gated milestones, and resolving visual annotations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`light ${inter.variable} ${caveat.variable}`}>
      <body className="min-h-screen font-sans antialiased bg-[var(--br-bg)] text-[var(--br-text)] selection:bg-[var(--br-accent)]/20">
        <DeveloperStoreProvider>
          <ThemeProvider>
            <TooltipProvider delayDuration={200}>
              <MidnightToastProvider>{children}</MidnightToastProvider>
            </TooltipProvider>
          </ThemeProvider>
        </DeveloperStoreProvider>
      </body>
    </html>
  );
}
