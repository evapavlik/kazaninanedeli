"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AUTHOR_EMAIL, AUTHOR_NAME } from "@/lib/author";
import eva from "../../../public/eva.jpg";
import s from "./write.module.css";

const OPEN = "kazani:write-to-me";
export const openWritePanel = () => window.dispatchEvent(new Event(OPEN));

/**
 * A line to the author from any page, by e-mail. The address is shown as well:
 * the button does nothing on a computer without a mail program.
 * Marked data-guide-chrome: „Soustředění" hides it with the rest.
 */
export default function WriteToMe() {
  const [open, setOpen] = useState(false);
  const [season, setSeason] = useState<string>();
  const [copied, setCopied] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const write = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onOpen = () => {
      opener.current = document.activeElement as HTMLElement | null;
      // The panel sits outside the page that carries the colours of the season.
      setSeason(document.querySelector<HTMLElement>("main [data-season]")?.dataset.season);
      setCopied(false);
      setOpen(true);
    };
    window.addEventListener(OPEN, onOpen);
    return () => window.removeEventListener(OPEN, onOpen);
  }, []);

  const close = () => {
    setOpen(false);
    // The side tab is hidden while the panel is open; wait until it is back.
    requestAnimationFrame(() => opener.current?.focus());
  };

  useEffect(() => {
    if (open) write.current?.focus();
  }, [open]);

  const copy = () =>
    navigator.clipboard.writeText(AUTHOR_EMAIL).then(
      () => setCopied(true),
      () => {}, // The address stays on screen and can be selected by hand.
    );

  return (
    <div data-guide-chrome className={s.root}>
      <button type="button" className={s.side} hidden={open} onClick={openWritePanel}>
        Napiš mi
      </button>
      {open && (
        <section
          role="dialog"
          aria-label="Napiš mi"
          className={s.sheet}
          data-season={season}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
        >
          <div className={s.who}>
            <Image src={eva} alt="" width={112} />
            <p>{AUTHOR_NAME}</p>
            <button type="button" className={s.close} onClick={close}>
              Zavřít
            </button>
          </div>
          <h2>Co ti pomohlo a co ti chybí?</h2>
          <p className={s.note}>Napiš mi e-mail. Čtu všechno, co přijde.</p>
          <a
            ref={write}
            className={s.btn}
            href={`mailto:${AUTHOR_EMAIL}?subject=${encodeURIComponent("Kázání na neděli")}`}
          >
            Napsat e-mail
          </a>
          <p className={s.address}>
            <span>{AUTHOR_EMAIL}</span>
            <button type="button" onClick={copy}>
              {copied ? "Zkopírováno" : "Kopírovat adresu"}
            </button>
          </p>
        </section>
      )}
    </div>
  );
}
