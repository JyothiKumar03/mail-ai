import "./globals.css";
import "@copilotkit/react-ui/styles.css";
import type { Metadata } from "next";
import { Playfair_Display, Sora } from "next/font/google";

import { cn } from "@/lib/utils";
import { CopilotProvider } from "@/app/copilot-provider";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Mail AI",
  description: "Mail AI frontend"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={cn(
          "min-h-screen bg-background text-foreground antialiased",
          sora.variable,
          playfair.variable
        )}
      >
        <CopilotProvider>{children}</CopilotProvider>
      </body>
    </html>
  );
}
