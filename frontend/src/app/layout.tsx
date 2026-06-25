import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SecureClick - Verify Before You Click",
  description: "Identify phishing websites, malicious redirects, fake shopping pages, and brand impersonation attacks instantly before interacting with them.",
  keywords: ["cybersecurity", "phishing detector", "link checker", "domain safety", "anti-scam"],
  openGraph: {
    title: "SecureClick - Realtime Link and URL Scanner",
    description: "Scan links for scams and brand impersonation before clicking.",
    type: "website",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body
        className={`${inter.variable} ${outfit.variable} antialiased min-h-screen bg-background text-foreground`}
      >
        {children}
      </body>
    </html>
  );
}
