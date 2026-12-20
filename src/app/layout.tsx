import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mekaniklab",
  description:
    "Beskriv en Roblox-mekanik, gennemgå planen og Luau-scripts, og kopiér dem til Studio.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="da">
      <body>{children}</body>
    </html>
  );
}
