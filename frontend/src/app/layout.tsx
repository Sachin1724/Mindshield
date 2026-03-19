import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "MINDSHIELD - Mental Wellness",
  description: "Advanced mental wellness platform with AI insights.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${jakarta.variable} font-sans antialiased bg-background min-h-screen text-slate-800 transition-colors duration-300`}>
        <div className="flex relative min-h-screen">
          <Sidebar />
          <div className="flex-1 ml-24 flex flex-col min-h-screen transition-all duration-500">
            <Header />
            <main className="flex-1 p-4 sm:p-8 pt-0">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
