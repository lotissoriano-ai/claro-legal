import type { Metadata } from "next";
import { AuthProvider } from "@propelauth/nextjs/client";
import { requireEnv } from "@/lib/requiredEnv";
import "./fonts.css";
import "./globals.css";

const authUrl = requireEnv("NEXT_PUBLIC_AUTH_URL");

export const metadata: Metadata = {
  title: {
    default: "Claro Legal",
    template: "%s · Claro Legal",
  },
  description: "Guided legal forms and court documents with clarity and care.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider authUrl={authUrl}>{children}</AuthProvider>
      </body>
    </html>
  );
}
