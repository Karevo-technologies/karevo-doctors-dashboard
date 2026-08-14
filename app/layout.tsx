import type { Metadata } from "next";
import { Inter, Space_Grotesk, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/context/AuthContext";
import { OrgDataProvider } from "@/context/OrgDataContext";
import { AdminDataProvider } from "@/context/AdminDataContext";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  fallback: ["Segoe UI", "system-ui", "sans-serif"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "K-ID Organisation Dashboard",
  description: "Karevo K-ID — Organisation Dashboard",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthProvider>
            <OrgDataProvider>
              <AdminDataProvider>{children}</AdminDataProvider>
            </OrgDataProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
