import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "QR Portfolio | Create Your Digital Page",
  description: "Build a beautiful, customizable landing page for your QR code in minutes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased text-gray-900 bg-[#F8F9FB]`} suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

