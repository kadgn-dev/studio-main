import type { Metadata, Viewport } from "next";

import { Inter } from "next/font/google";

import "./globals.css";
import { headers } from "next/headers";

import { GlobalErrorBoundary } from "@/components/error-boundary";
import { PWAInitializer } from "@/components/pwa/pwa-initializer";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { AppProvider } from "@/context/app-context";
import { AuthProvider } from "@/context/auth-context";
import { CollaborationProvider } from "@/context/collaboration-context";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
});

export const metadata: Metadata = {
  title: "NeuraTradic Dashboard",
  description: "AI-Powered Trading Dashboard for Deriv Synthetics",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NeuraTradic",
  },
  icons: {
    icon: "/icons/icon-192x192.png",
    apple: "/icons/icon-192x192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Get nonce from headers for CSP compliance
  const headersList = await headers();
  headersList.get('x-nonce');

  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* Nonce is handled by middleware */}
      </head>
      <body
        className={`${inter.className} antialiased bg-background text-foreground`}
      >
        <ThemeProvider defaultTheme="light" storageKey="theme">
          <GlobalErrorBoundary>
            <AuthProvider>
              <CollaborationProvider>
                <AppProvider>
                  <PWAInitializer />
                  {children}
                  <Toaster />
                </AppProvider>
              </CollaborationProvider>
            </AuthProvider>
          </GlobalErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  );
}
