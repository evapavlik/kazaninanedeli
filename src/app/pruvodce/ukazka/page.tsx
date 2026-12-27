import Link from "next/link";
import type { Metadata } from "next";
import Page from "@/components/page/Page";
import { Row } from "@/components/page/PageFrame";
import s from "@/components/page/page.module.css";
import { workedExample } from "@/data/example";
import { steps } from "@/data/steps";

export const metadata: Metadata = {
  title: `Ukázkový příklad — Lk 15,1–7`,
  description: `Kompletně zpracovaná příprava kázání na Podobenství o ztracené ovci.`,
};

export default function UkazkaPage() {
  return (
    <Page title={workedExample.title} lead={workedExample.introduction}>
      <Row name={workedExample.bibleReference}>
        <p className={s.scripture}>{workedExample.bibleText}</p>
      </Row>

      {workedExample.steps.map((example) => {
        const step = steps.find((st) => st.slug === example.stepSlug);
        if (!step) return null;
        return (
          <Row key={example.stepNumber} name={`${example.stepNumber}. ${step.title}`}>
            <h3>Praktické kroky</h3>
            <ul>
              {step.practicalSteps.map((practical) => (
                <li key={practical}>{practical}</li>
              ))}
            </ul>
            <h3>Otázky a odpovědi</h3>
            {step.questions.map((question, i) => (
              <div key={question}>
                <p className={s.question}>{question}</p>
                {example.questionAnswers[i] && <p className={s.answer}>{example.questionAnswers[i]}</p>}
              </div>
            ))}
            {example.notes && (
              <>
                <h3>Zápisky</h3>
                <p className={s.notes}>{example.notes}</p>
              </>
            )}
            <h3>Komentář</h3>
            <p>{example.commentary}</p>
          </Row>
        );
      })}

      <Row>
        <div className={s.actions}>
          <Link href="/pruvodce/priprava" className={s.btn}>
            Začít vlastní přípravu
          </Link>
          <Link href="/" className={s.quiet}>
            Zpět na úvod
          </Link>
        </div>
      </Row>
    </Page>
  );
}
