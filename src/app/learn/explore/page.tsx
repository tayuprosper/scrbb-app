"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import ModuleCover from "@/components/ModuleCover";

type Mod = {
  id: string;
  title: string;
  description: string | null;
  level: string | null;
  is_paid: boolean;
  cover_color: string | null;
  cover_icon: string | null;
  cover_image_url: string | null;
};
type Lesson = { id: string; module_id: string; title: string; position: number };

export default function ExplorePage() {
  const supabase = createClient();
  const [mods, setMods] = useState<Mod[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from("modules").select("id, title, description, level, is_paid, cover_color, cover_icon, cover_image_url").order("title"),
      supabase.from("lesson_outline").select("id, module_id, title, position").order("position"),
    ]).then(([m, l]) => {
      setMods((m.data ?? []) as Mod[]);
      setLessons((l.data ?? []) as Lesson[]);
      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    return mods
      .filter((m) => (level ? m.level === level : true))
      .map((m) => {
        const ls = lessons.filter((l) => l.module_id === m.id);
        const moduleHit = !q || m.title.toLowerCase().includes(q) || (m.description ?? "").toLowerCase().includes(q);
        const lessonHits = q ? ls.filter((l) => l.title.toLowerCase().includes(q)) : [];
        return { mod: m, count: ls.length, lessonHits, show: moduleHit || lessonHits.length > 0 };
      })
      .filter((r) => r.show);
  }, [mods, lessons, q, level]);

  const levels = ["beginner", "intermediate", "practical"];

  return (
    <div>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--ink)" }}>Explore Courses</h1>

      <div className="lp-phone-wrap" style={{ marginTop: 14 }}>
        <span aria-hidden="true">🔎</span>
        <input
          placeholder="Search lessons and modules"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button onClick={() => setQuery("")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)" }} aria-label="Clear">
            ✕
          </button>
        )}
      </div>

      <div className="lp-chip-row" style={{ marginTop: 12 }}>
        <button
          className="lp-chip"
          style={level === null ? { background: "var(--primary)", color: "#fff", borderColor: "var(--primary)" } : undefined}
          onClick={() => setLevel(null)}
        >
          All
        </button>
        {levels.map((l) => (
          <button
            key={l}
            className="lp-chip"
            style={level === l ? { background: "var(--primary)", color: "#fff", borderColor: "var(--primary)", textTransform: "capitalize" } : { textTransform: "capitalize" }}
            onClick={() => setLevel(level === l ? null : l)}
          >
            {l}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="lp-center">
          <div className="lp-spinner" />
        </div>
      ) : results.length === 0 ? (
        <div className="lp-center">
          <p>Nothing found for &quot;{query}&quot;</p>
        </div>
      ) : (
        <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          {results.map((r) => (
            <Link key={r.mod.id} href={`/learn/module/${r.mod.id}`} className="lp-card" style={{ textDecoration: "none", color: "inherit" }}>
              <ModuleCover color={r.mod.cover_color ?? "var(--primary)"} icon={r.mod.cover_icon} height={120} />
              <div style={{ marginTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <p style={{ fontSize: 18, fontWeight: 800, color: "var(--ink)" }}>{r.mod.title}</p>
                {r.mod.is_paid && <span className="lp-tag lp-tag--pro">Pro</span>}
              </div>
              {r.mod.description && <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>{r.mod.description}</p>}
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                {r.mod.level && <span className="lp-tag" style={{ textTransform: "capitalize" }}>{r.mod.level}</span>}
                <span className="lp-tag">{r.count} lessons</span>
              </div>
              {r.lessonHits.length > 0 && (
                <div style={{ marginTop: 12, borderTop: "1px solid var(--line)", paddingTop: 10 }}>
                  {r.lessonHits.slice(0, 3).map((l) => (
                    <p key={l.id} style={{ fontSize: 13, color: "var(--ink)", marginBottom: 4 }}>
                      Lesson {l.position}: {l.title}
                    </p>
                  ))}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
