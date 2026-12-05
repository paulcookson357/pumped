import type { Metadata, Viewport } from "next";
import { BottomNav } from "@/components/layout/BottomNav";
import { TopHeader } from "@/components/layout/TopHeader";
import { InstallBanner } from "@/components/pwa/InstallBanner";
import { InstallGuideModal } from "@/components/pwa/InstallGuideModal";
import { PwaUpdateBanner } from "@/components/pwa/PwaUpdateBanner";
import { ServiceWorkerRegistrar } from "@/components/pwa/ServiceWorkerRegistrar";
import { SyncBootstrap } from "@/components/pwa/SyncBootstrap";
import { ActiveWorkoutHost } from "@/components/workout/ActiveWorkoutHost";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pumped",
  description: "Personal mobile-first strength training tracker and calendar.",
  applicationName: "Pumped",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Pumped",
  },
  formatDetection: {
    telephone: false,
    date: false,
    email: false,
    address: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const EARLY_INSTALL_PROMPT_CAPTURE_SCRIPT = `
(function(){
  if (typeof window === "undefined") return;
  window.__pumpedDeferredInstallPrompt = null;
  window.addEventListener("beforeinstallprompt", function(e) {
    e.preventDefault();
    window.__pumpedDeferredInstallPrompt = e;
  });
  window.addEventListener("appinstalled", function() {
    window.__pumpedDeferredInstallPrompt = null;
  });
})();
`.trim();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: EARLY_INSTALL_PROMPT_CAPTURE_SCRIPT,
          }}
        />
      </head>
      <body className="min-h-dvh bg-white text-zinc-950 antialiased">
        <ServiceWorkerRegistrar />
        <SyncBootstrap />
        <TopHeader />
        <InstallBanner />
        <PwaUpdateBanner />
        <main className="w-full px-4 pt-4 pb-[calc(7.5rem+env(safe-area-inset-bottom))] sm:px-6">
          {children}
        </main>
        <ActiveWorkoutHost />
        <InstallGuideModal />
        <BottomNav />
      </body>
    </html>
  );
}
