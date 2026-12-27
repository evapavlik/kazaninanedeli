import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WriteToMe from "@/components/write/WriteToMe";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Kázání na neděli — Průvodce přípravou kázání",
    template: "%s | Kázání na neděli",
  },
  description:
    "Interaktivní průvodce přípravou kázání pro začínající kazatele v Církvi československé husitské. Krok za krokem od textu ke kázání.",
  keywords: ["kázání", "příprava kázání", "CČSH", "hermeneutika", "exegeze", "homiletika"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs">
      <body
        className={`${fontVariables} font-jakarta antialiased`}
      >
        <div className="flex min-h-screen flex-col">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <WriteToMe />
        <Analytics />
      </body>
    </html>
  );
}
