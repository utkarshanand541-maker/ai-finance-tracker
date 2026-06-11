import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Spendly — Smart Expense Tracking",
  description:
    "AI-powered finance tracker that automatically categorizes your spending and provides intelligent insights to help you save money.",
  keywords: ["finance tracker", "expense manager", "AI budgeting", "spending insights"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
