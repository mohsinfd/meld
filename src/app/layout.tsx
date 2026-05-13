import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { StoreHydration } from "@/components/providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Meld",
  description: "Artifact-first AI workspace for PMs",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <TooltipProvider>
          <StoreHydration>
            <header className="h-12 border-b border-border flex items-center px-4 shrink-0">
              <Link href="/" className="text-sm font-semibold tracking-tight">
                Meld
              </Link>
            </header>
            <main className="flex-1 flex flex-col overflow-hidden">
              {children}
            </main>
          </StoreHydration>
        </TooltipProvider>
      </body>
    </html>
  );
}
