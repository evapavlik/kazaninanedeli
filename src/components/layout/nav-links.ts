import { phases } from "@/data/phases";

export const navLinks: { href: string; label: string; badge?: string }[] = [
  { href: "/pruvodce/priprava", label: "Průvodce" },
  { href: "/kazani", label: "Kázání" },
  { href: "/metodika", label: "Metodika" },
  { href: "/slovnik", label: "Slovník" },
  { href: "/zdroje", label: "Zdroje" },
  { href: "/o-projektu", label: "O projektu", badge: "zkušební provoz" },
];

/** The home page and the four phases open with a picture and bring their own header and footer. */
export function hasOwnChrome(pathname: string): boolean {
  return pathname === "/" || phases.some((p) => pathname === `/pruvodce/${p.slug}`);
}
