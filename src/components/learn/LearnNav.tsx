"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/useAuth";

const LINKS = [
  { href: "/learn", label: "Home" },
  { href: "/learn/explore", label: "Explore" },
  { href: "/learn/plans", label: "Scrbb Pro" },
];

export default function LearnNav() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const { session } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [initial, setInitial] = useState("S");

  useEffect(() => {
    const uid = session?.user.id;
    if (!uid) return;
    supabase
      .from("profiles")
      .select("full_name, avatar_url")
      .eq("id", uid)
      .maybeSingle()
      .then(({ data }) => {
        setAvatarUrl(data?.avatar_url ?? null);
        setInitial((data?.full_name ?? "S").trim().charAt(0).toUpperCase() || "S");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/");
    router.refresh();
  }

  return (
    <header className="lp-nav">
      <div className="lp-nav__inner">
        <Link href="/learn" style={{ fontWeight: 900, fontSize: 18, color: "var(--primary)", textDecoration: "none" }}>
          Scrbb
        </Link>
        <nav className="lp-nav__links">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={pathname === l.href ? "is-active" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Link href="/learn/profile" className="lp-nav__avatar" aria-label="Profile">
          {avatarUrl ? <img src={avatarUrl} alt="" /> : initial}
        </Link>
        <button className="lp-nav__logout" onClick={logout}>
          Log out
        </button>
      </div>
    </header>
  );
}
