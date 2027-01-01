import Script from "next/script";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/hooks/use-auth";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "BriefReady — Make every brief clear", template: "%s · BriefReady" },
  description: "Turn client requests into clear, traceable project briefs.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <div className="effect-root">
            <div
              data-aifx="fluted-glass"
              data-aifx-colors="#080d1a,#17284b,#2c4978,#4e6fa6"
              data-aifx-bg="#080d1a"
              data-aifx-bg-alpha="0.9"
              data-aifx-speed="0.42"
              data-aifx-flutes="24"
              data-aifx-distortion="0.35"
              data-aifx-highlight="0.92"
              data-aifx-blur="0.22"
              data-aifx-mouse="0.35"
              aria-hidden="true"
              style={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none" }}
            />
            <div className="site-content">{children}</div>
          </div>
        </AuthProvider>
        <Script id="aifx-performance" src="/aifx-performance.js" strategy="beforeInteractive" />
        <Script src="https://cdn.aidesigner.ai/effects/runtime/v1.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
