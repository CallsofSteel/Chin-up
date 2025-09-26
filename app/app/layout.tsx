import "./globals.css";
import type { Metadata } from "next";
import { ReactNode } from "react";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Phoenix Clean",
  description: "Rise from the ashes. Reclaim your SOL."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans bg-phoenix-charcoal text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
