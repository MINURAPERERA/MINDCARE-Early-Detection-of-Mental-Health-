import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import NavigationWrapper from "../components/NavigationWrapper";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MindCare Voice — Your Mental Wellness Companion",
  description:
    "A playful, voice-powered mental wellness companion for students and young adults.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#111111",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={nunito.variable}>
      <body>
        <AuthProvider>
          <div className="app-shell relative">
            <NavigationWrapper />

            <main className="main-content">
              {children}
            </main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
