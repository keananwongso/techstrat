import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SimulatorProvider } from "@/components/dashboard/SimulatorProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DepotOS | TransLink Electric Bus Depot Mission Control",
  description:
    "Real-time monitoring and control for TransLink electric bus depot operations — Telemetry, SCADA, CMS, Scheduling, and Predictive Maintenance unified.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <SimulatorProvider>{children}</SimulatorProvider>
      </body>
    </html>
  );
}
