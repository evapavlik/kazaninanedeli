import { connection } from "next/server";
import { getHomeSeason } from "@/lib/home-sunday";
import PageFrame, { type PageFrameProps } from "./PageFrame";

export default async function Page(props: Omit<PageFrameProps, "season">) {
  // The season follows today's date, so the page is rendered for every visit.
  await connection();
  return <PageFrame season={getHomeSeason()} {...props} />;
}
