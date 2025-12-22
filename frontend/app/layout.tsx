import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI News Hub - Latest Artificial Intelligence News",
  description: "Stay updated with the latest AI news, breakthroughs, and developments in artificial intelligence technology.",
  keywords: ["AI", "Artificial Intelligence", "Machine Learning", "Deep Learning", "News", "Technology"],
  openGraph: {
    title: "AI News Hub",
    description: "Latest AI and artificial intelligence news",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <Navigation />
        {children}
      </body>
    </html>
  );
}
