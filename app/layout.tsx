import type { Metadata } from "next";
import BackNavigationFix from "@/components/BackNavigationFix";
import CustomCursor from "@/components/CustomCursor";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eco Leaf",
  description:
    "Eco Leaf is a premier master-planned community in Phnom Penh featuring luxury villas, towers, and world-class amenities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full scroll-smooth antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <BackNavigationFix />
          <CustomCursor />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
