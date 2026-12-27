export type CategoryId = "keyword" | "actor" | "tension" | "question";

/** The four kinds of note. Their colours are set by data-cat in globals.css. */
export const annotationCategories: { id: CategoryId; name: string; hint: string }[] = [
  { id: "keyword", name: "Klíčové slovo", hint: "Opakuje se nebo nese hlavní myšlenku." },
  { id: "actor", name: "Osoby a děje", hint: "Kdo tu jedná, mluví a co se děje." },
  { id: "tension", name: "Zlom / napětí", hint: "Kontrast nebo překvapení. Tam bývá jádro kázání." },
  { id: "question", name: "Otázka", hint: "Co ti není jasné nebo tě zarazilo." },
];
