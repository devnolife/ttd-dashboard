import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "TTD EdDSA ✨ - Digital Document Signing",
  description: "Modern digital document signing system with EdDSA cryptographic signatures - sleek, secure, and Gen Z ready 🚀",
  keywords: ["digital signature", "document signing", "EdDSA", "cryptography", "secure", "modern"],
  authors: [{ name: "TTD EdDSA Team" }],
  creator: "TTD EdDSA",
  publisher: "TTD EdDSA",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} font-sans antialiased bg-background text-foreground`}>
        <div className="min-h-screen bg-gradient-to-br from-white via-purple-50/20 to-blue-50/20">
          {children}
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'hsl(0, 0%, 100%)',
              color: 'hsl(0, 0%, 9%)',
              border: '1px solid hsl(0, 0%, 90%)',
              borderRadius: '0.875rem',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
            }
          }}
        />
      </body>
    </html>
  );
}
