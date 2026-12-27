import Link from "next/link";
import Page from "@/components/page/Page";
import { Row } from "@/components/page/PageFrame";
import s from "@/components/page/page.module.css";

export default function NotFound() {
  return (
    <Page title="Tahle stránka tu není">
      <Row>
        <p>Odkaz je možná starý nebo v adrese chybí písmeno. Tvoje příprava zůstává uložená v prohlížeči.</p>
        <Link href="/" className={s.btn}>
          Zpět na úvod
        </Link>
      </Row>
    </Page>
  );
}
