"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useAuth } from "@/lib/auth";
import { AccountMenu } from "./AccountMenu";

export function Navbar() {
  const { user } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  // Close the account menu on outside click / Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (wrapper.current && !wrapper.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Admins review suggestions; everyone else submits one.
  const suggestionHref = user?.role === "platform_admin" ? "/suggestions" : "/suggestions/new";

  return (
    <header className="relative z-30 bg-brand">
      <div ref={wrapper} className="mx-auto flex h-[97px] max-w-[1440px] items-center justify-between gap-4 px-5 md:px-20">
        <Link href="/" aria-label="Home" className="shrink-0 md:ml-12">
          <Image src="/images/logo.png" alt="Logo" width={76} height={69} priority />
        </Link>

        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-[13px] font-medium text-black sm:text-base md:absolute md:left-1/2 md:-translate-x-1/2">
          <Link href="/" className="hover:text-forest">Home</Link>
          <Link href="/events" className="hover:text-forest">event</Link>
          <Link href="/leaderboard" className="hover:text-forest">Leaderboard</Link>
          <Link href={suggestionHref} className="hover:text-forest">Suggestion</Link>
        </nav>

        <button
          type="button"
          onClick={() => (user ? setMenuOpen((o) => !o) : router.push("/login"))}
          aria-expanded={user ? menuOpen : undefined}
          className="h-11 w-[110px] shrink-0 rounded-[20px] bg-mint text-base font-semibold text-forest transition hover:brightness-95"
        >
          Account
        </button>

        {user && menuOpen && <AccountMenu user={user} onClose={() => setMenuOpen(false)} />}
      </div>
    </header>
  );
}
