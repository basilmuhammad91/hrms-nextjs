import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/providers";
import { getServerSession } from "next-auth";
import { Toaster } from "sonner";
import { authOptions } from "@/app/api/auth/[...nextauth]/option";
import PWAInitializer from "@/components/Others/PWAInitializer"; // Add this import


const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata = {
  title: "Dumo",
  keywords: ["Dumo", "Dashboard", "Next.js", "PWA"],
  description: "Dumo - A Payroll Management System",
};

export default async function RootLayout({ children }) {
  const session = await getServerSession(authOptions);

  

  return (
    <html lang="en">
      <head>
        {/* PWA Requirements */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#ffffff" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />

        {/* Viewport Restrictions (Next.js 15+) */}
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
        />
      </head>

      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Toaster position="bottom-right" />
        <Providers session={session}>
          {children}
          <PWAInitializer /> {/* Add this component */}
          </Providers>
      </body>
    </html>
  );
}
