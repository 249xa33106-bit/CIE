import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "IGNITE 2027 – People's Choice Award | GPREC CIE",
  description:
    "Your Vote. Your Voice. Your Favourite Innovation. Official voting platform for IGNITE 2027 – CIE Innovation & Startup Summit at G. Pulla Reddy Engineering College, Kurnool.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-white font-sans text-navy">
        {children}
      </body>
    </html>
  );
}
