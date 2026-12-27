import type { Metadata } from "next";
import Page from "@/components/page/Page";
import { Row } from "@/components/page/PageFrame";
import s from "@/components/page/page.module.css";

export const metadata: Metadata = {
  title: "Zdroje",
  description: "Doporučená literatura a odkazy pro přípravu kázání.",
};

interface Resource {
  title: string;
  author: string;
  description: string;
}

const resources: Resource[] = [
  {
    title: "Kazatelství v kontextu tradice a přítomnosti",
    author: "Ján Liguš, Tomáš Butta, Pavel Kolář a kol.",
    description:
      "Kolektivní monografie Husitské teologické fakulty UK (2014). Primární zdroj pro homiletiku v tradici CČSH — od Farského přes Kováře, Trtíka a Rutrleho k současnosti. Z ní čerpají úvodní texty tohoto průvodce.",
  },
  {
    title: "Hermeneutika jako teorie porozumění",
    author: "Petr Pokorný",
    description:
      "Základní dílo o hermeneutice v českém jazyce. Teoretický základ tohoto průvodce — od principů porozumění přes metody interpretace po praktický výklad.",
  },
  {
    title: "Biblical Preaching",
    author: "Haddon W. Robinson",
    description:
      "Klasická učebnice přípravy expozičního kázání. 10 fází od biblického textu ke kázání.",
  },
  {
    title: "Preparing Expository Sermons",
    author: "Ramesh Richard",
    description:
      "Praktický průvodce 7 kroky přípravy kázání — od studia textu po přednes.",
  },
  {
    title: "Christ-Centered Preaching",
    author: "Bryan Chapell",
    description:
      "Přístup ke kázání, který zdůrazňuje kristocentrickou perspektivu a koncept FCF (Fallen Condition Focus).",
  },
  {
    title: "Úvod do Nového zákona",
    author: "Petr Pokorný, Ulrich Heckel",
    description:
      "Přehledné uvedení do novozákonních knih — užitečné pro pochopení kontextu jednotlivých textů.",
  },
  {
    title: "Výklad Markova evangelia",
    author: "Petr Pokorný",
    description:
      "Příklad důkladné exegeze jednotlivé biblické knihy — inspirace pro vlastní práci s textem.",
  },
];

export default function ZdrojePage() {
  return (
    <Page title="Zdroje" lead="Doporučená literatura pro ty, kdo se chtějí do přípravy kázání ponořit hlouběji.">
      {resources.map((resource) => (
        <Row key={resource.title} name={<p className={s.author}>{resource.author}</p>} plain>
          <h2 className={s.book}>{resource.title}</h2>
          <p>{resource.description}</p>
        </Row>
      ))}
    </Page>
  );
}
