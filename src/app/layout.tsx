import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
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
    // globals.css scrolls smoothly; this lets a new page open at its top at once
    // instead of getting stuck on the way there.
    <html lang="cs" data-scroll-behavior="smooth">
      <body
        className={`${fontVariables} font-jakarta antialiased`}
      >
        <div className="flex min-h-screen flex-col">
          <main className="flex-1">{children}</main>
        </div>
        <WriteToMe />
        <Analytics />
      </body>
    </html>
  );
}
