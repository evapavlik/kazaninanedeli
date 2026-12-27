"use client";

import Link from "next/link";
import { useState } from "react";
import { navLinks } from "@/components/layout/nav-links";
import s from "./home.module.css";

export default function HomeHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className={s.header}>
      <Link href="/" className={s.logo}>
        Kázání na neděli
      </Link>
      <button
        type="button"
        className={s.burger}
        aria-label={open ? "Zavřít nabídku" : "Otevřít nabídku"}
        aria-expanded={open}
        aria-controls="home-nav"
        onClick={() => setOpen(!open)}
      >
        <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d={open ? "M5 5l14 14M19 5L5 19" : "M3 6h18M3 12h18M3 18h18"} />
        </svg>
      </button>
      <nav id="home-nav" className={`${s.nav} ${open ? s.navOpen : ""}`}>
        {navLinks.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
