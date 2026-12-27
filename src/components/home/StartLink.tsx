"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { hasWork } from "@/lib/sunday-storage";

/** The way into the guide; says „Pokračovat" once there is something to go on with. */
export default function StartLink({ className }: { className?: string }) {
  const [work, setWork] = useState(false);
  useEffect(() => {
    const update = () => setWork(hasWork());
    update();
    window.addEventListener("kazani:local-storage", update);
    return () => window.removeEventListener("kazani:local-storage", update);
  }, []);
  return (
    <Link href="/pruvodce/priprava" className={className}>
      {work ? "Pokračovat v přípravě" : "Začít přípravu"}
    </Link>
  );
}
