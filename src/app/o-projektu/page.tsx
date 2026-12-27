import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import Page from "@/components/page/Page";
import { Row } from "@/components/page/PageFrame";
import s from "@/components/page/page.module.css";
import WriteButton from "@/components/write/WriteButton";
import { AUTHOR_NAME } from "@/lib/author";
import eva from "../../../public/eva.jpg";

export const metadata: Metadata = {
  title: "O projektu",
  description: "Kdo průvodce přípravou kázání připravuje, proč a z čeho vychází.",
};

export default function OProjektuPage() {
  return (
    <Page
      title="Kázání na neděli"
      lead={"Interaktivní průvodce pro začínající kazatele v\u00A0Církvi československé husitské."}
    >
      <Row name={<Image src={eva} alt={AUTHOR_NAME} width={440} loading="eager" className={s.photo} />} plain>
        <p className={s.letter}>{"Jsem studentkou husitské teologie, připravuji se na farářskou službu a\u00A0zároveň pracuji ráda s\u00A0AI."}</p>
        <p className={s.letter}>{"Při studiu přípravy kázání mě napadlo možnosti AI vyzkoušet na konkrétním problému — tím je právě příprava kázání. Je to disciplína, která vyžaduje hlubokou duchovní přípravu a\u00A0znalost Bible i\u00A0historie."}</p>
        <p className={s.letter}>{"A\u00A0tak zkouším, jak by mi — jako nováčkovi — právě AI mohla pomoct."}</p>
        <p className={s.sign}>{AUTHOR_NAME}</p>
      </Row>

      <Row name="Proč to dělám">
        <p>{"Příprava kázání je náročná disciplína. Vyžaduje práci s\u00A0biblickým textem, porozumění jeho kontextu, schopnost najít aktuální sdělení a\u00A0předat ho srozumitelně posluchačům. Sama jako začínající kazatelka vím, jak může být tento úkol zahlcující — zvlášť když před ním stojíš poprvé."}</p>
        <p>{"Chtěla jsem si vytvořit průvodce, který nabídne jasnou cestu krok za krokem — od prvního setkání s\u00A0textem až k\u00A0připravenému kázání. Snažím se v\u00A0něm kombinovat akademickou hermeneutickou metodologii s\u00A0praktickými zahraničními přístupy a\u00A0převádět je do srozumitelné formy."}</p>
      </Row>

      <Row name="Církev československá husitská">
        <p>{"Průvodce připravuji pro CČSH — církev, ke které patřím a\u00A0pro jejíž budoucí službu se připravuji. Kázání má v\u00A0její bohoslužebné praxi ústřední místo — je prostorem, kde se biblický text setkává se životem sboru. Snažím se, aby průvodce respektoval specifika CČSH: liturgický kontext, ekumenickou otevřenost a\u00A0důraz na propojení tradice se současností."}</p>
      </Row>

      <Row name="Z čeho vycházím">
        <p>
          <b>Hermeneutická teorie:</b> Vycházím z díla Petra Pokorného <em>Hermeneutika jako teorie porozumění</em>,
          které je nejucelelějším českým zpracováním hermeneutiky.
        </p>
        <p>
          <b>Zahraniční metody:</b> {"Čerpám z\u00A0osvědčených postupů evangelických (Robinson, Richard, Chapell) i\u00A0anglikánských církví (Licensed Lay Minister programy, kurzy pro začínající kazatele)."}
        </p>
        <p>
          <b>UX inspirace:</b> {"Design průvodce je inspirován workflow systémem aplikace Logos Bible Software — profesionálního nástroje pro studium Bible."}
        </p>
      </Row>

      <Row name="Zkušební provoz — budu ráda za zpětnou vazbu">
        <p>{"Aplikace je ve zkušebním provozu — učí se spolu se mnou. Budu ráda za tvou zpětnou vazbu, nápady a\u00A0náměty. Ať už jde o\u00A0chybu, o\u00A0to, co by\u00A0ti usnadnilo přípravu kázání, nebo o\u00A0jakýkoli podnět — napiš mi, prosím."}</p>
        <div className={s.actions} style={{ marginTop: 22 }}>
          <WriteButton className={s.btn} />
          <Link href="/pruvodce/priprava" className={s.quiet}>
            Začít průvodce
          </Link>
        </div>
      </Row>
    </Page>
  );
}
