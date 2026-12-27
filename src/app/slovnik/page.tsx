import type { Metadata } from "next";
import Glossary from "@/components/page/Glossary";
import Page from "@/components/page/Page";
import { glossary } from "@/data/glossary";

export const metadata: Metadata = {
  title: "Slovník pojmů",
  description: "Glosář základních pojmů z hermeneutiky, exegeze a homiletiky.",
};

export default function SlovnikPage() {
  const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term, "cs"));
  return (
    <Page
      title="Slovník pojmů"
      lead="Základní pojmy z hermeneutiky, exegeze a homiletiky, se kterými se v průvodci potkáš."
    >
      <Glossary terms={sorted} />
    </Page>
  );
}
