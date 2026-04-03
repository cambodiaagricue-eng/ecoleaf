import type { Metadata } from "next";
import BackNavigationFix from "@/components/BackNavigationFix";
import CustomCursor from "@/components/CustomCursor";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bygcam.com"),
  title: {
    default: "Eco Leaf",
    template: "%s | Eco Leaf",
  },
  applicationName: "Eco Leaf",
  description:
    "Eco Leaf is a premier master-planned community in Phnom Penh featuring luxury villas, towers, and world-class amenities.",
  keywords: [
    "Eco Leaf",
    "Phnom Penh real estate",
    "Cambodia property",
    "luxury villas Phnom Penh",
    "Phnom Penh tower residences",
    "master-planned community Cambodia",
    "Cambodia property investment",
    "Hun Sen Boulevard real estate",
  ],
  manifest: "/favicon_io/site.webmanifest",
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
