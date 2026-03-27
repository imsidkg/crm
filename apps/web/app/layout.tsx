import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "RelayCRM | Turn Inbound Emails into Structured Leads",
  description:
    "RelayCRM automatically extracts critical lead data from your inbox so you can stop copy-pasting and start closing.",
  icons: {
    icon: [{ url: "/crm-logo.svg", type: "image/svg+xml" }],
    apple: "/crm-logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- Material Symbols not in next/font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        />
      </head>
      <body
        className={`${inter.className} bg-surface text-on-surface antialiased selection:bg-primary/30 selection:text-on-surface`}
      >
        {children}
      </body>
    </html>
  );
}
