"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import type { GlossaryTerm } from "@/types";
import { Row } from "./PageFrame";
import s from "./page.module.css";

const slug = (term: string) => term.toLowerCase().replace(/\s+/g, "-");
/** „krize" finds „kříže" too: nobody should have to type diacritics. */
const flat = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default function Glossary({ terms }: { terms: GlossaryTerm[] }) {
  const [query, setQuery] = useState("");
  const q = flat(query.trim());
  const found = terms.filter((t) => flat(`${t.term} ${t.definition}`).includes(q));

  return (
    <>
      <Row className={s.find} name={<label htmlFor="glossary-search">Najít pojem</label>} plain>
        <input
          id="glossary-search"
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <p className={s.none} role="status" hidden={found.length > 0}>
          {found.length === 0 && "Tenhle pojem ve slovníku není. Zkus jen začátek slova."}
        </p>
      </Row>
      {found.map((item) => (
        <Row key={item.term} name={item.term} id={slug(item.term)} className={s.term}>
          <p>{item.definition}</p>
          {!!item.related?.length && (
            <p className={s.related}>
              Souvisí:{" "}
              {item.related.map((rel, i) => (
                <span key={rel}>
                  {i > 0 && ", "}
                  {/* The related term may be filtered out; it has to be back before the browser jumps. */}
                  <a href={`#${slug(rel)}`} onClick={() => flushSync(() => setQuery(""))}>
                    {rel}
                  </a>
                </span>
              ))}
            </p>
          )}
        </Row>
      ))}
    </>
  );
}
