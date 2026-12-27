import type { Metadata } from "next";
import { connection } from "next/server";
import SermonPreview from "@/components/kazani/SermonPreview";
import { getHomeSeason } from "@/lib/home-sunday";

export const metadata: Metadata = {
  title: "Náhled kázání",
  description: "Tvoje kázání z přípravy — vše na jednom místě.",
};

export default async function SermonPage() {
  await connection();
  return <SermonPreview season={getHomeSeason()} />;
}
