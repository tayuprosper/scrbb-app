"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/useAuth";
import ModuleCover from "@/components/ModuleCover";
import { CoverIcon } from "@/lib/icon-map";

type Lesson = { id: string; module_id: string; position: number; title: string; est_minutes: number | null };
type Mod = {
  id: string;
  title: string;
  is_paid: boolean;
  is_essential: boolean;
  cover_color: string | null;
  cover_icon: string | null;
};
type Track = { id: string; title: string; tagline: string | null; cover_color: string | null; cover_icon: string | null };
type TrackLink = { track_id: string; module_id: string; position: number };
type Progress = { lesson_id: string; status: string; updated_at: string };
type ModStat = Mod & { lessons: Lesson[]; total: number; done: number };

export default function DashboardPage() {
  const supabase = createClient();
  const { session } = useAuth();

  const [name, setName] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [mods, setMods] = useState<Mod[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [links, setLinks] = useState<TrackLink[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [loading, setLoading] = useState(true);
  const [sub, setSub] = useState<{ expires_at: string; plan: string } | null>(null);

  useEffect(() => {
    const uid = session?.user.id;
    if (!uid) return;

    async function load() {
      const [profile, modules, outline, prog, subs, trackRows, linkRows] = await Promise.all([
        supabase.from("profiles").select("full_name, interests").eq("id", uid!).single(),
        supabase.from("modules").select("id, title, is_paid, is_essential, cover_color, cover_icon").order("title"),
        supabase.from("lesson_outline").select("id, module_id, position, title, est_minutes").order("position"),
        supabase.from("lesson_progress").select("lesson_id, status, updated_at").eq("user_id", uid!).order("updated_at", { ascending: false }),
        supabase
          .from("subscriptions")
          .select("expires_at, plan")
          .eq("user_id", uid!)
          .eq("status", "active")
          .gt("expires_at", new Date().toISOString())
          .order("expires_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase.from("tracks").select("id, title, tagline, cover_color, cover_icon").eq("is_published", true).order("position").order("title"),
        supabase.from("track_modules").select("track_id, module_id, position").order("position"),
      ]);

      setName((profile.data?.full_name ?? "").split(" ")[0]);
      setInterests(profile.data?.interests ?? []);
      setSub(subs.data ?? null);
      setMods((modules.data ?? []) as Mod[]);
      setLessons(outline.data ?? []);
      setProgress((prog.data ?? []) as Progress[]);
      setTracks((trackRows.data ?? []) as Track[]);
      setLinks((linkRows.data ?? []) as TrackLink[]);
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id]);

  if (loading) {
    return (
      <div className="lp-center">
        <div className="lp-spinner" />
      </div>
    );
  }

  const done = new Set(progress.filter((p) => p.status === "completed").map((p) => p.lesson_id));

  const stats: ModStat[] = mods
    .map((m) => {
      const ls = lessons.filter((l) => l.module_id === m.id);
      return { ...m, lessons: ls, total: ls.length, done: ls.filter((l) => done.has(l.id)).length };
    })
    .filter((m) => m.total > 0);
  const statById = new Map(stats.map((m) => [m.id, m]));
  const hasWorkLeft = (m?: ModStat) => !!m && m.done < m.total;

  const myTracks = tracks
    .filter((t) => interests.includes(t.id))
    .map((t) => ({
      track: t,
      modules: links
        .filter((l) => l.track_id === t.id)
        .sort((a, b) => a.position - b.position)
        .map((l) => statById.get(l.module_id))
        .filter((m): m is ModStat => !!m),
    }));
  const otherTracks = tracks.filter((t) => !interests.includes(t.id));

  const lessonModule = new Map(lessons.map((l) => [l.id, l.module_id]));
  const lastTouched = progress.map((p) => statById.get(lessonModule.get(p.lesson_id) ?? "")).find((m) => hasWorkLeft(m));
  const firstInTracks = myTracks.flatMap((t) => t.modules).find((m) => hasWorkLeft(m));
  const active = lastTouched ?? firstInTracks ?? stats.find((m) => hasWorkLeft(m)) ?? null;
  const currentLesson = active ? active.lessons.find((l) => !done.has(l.id)) : null;

  const essentials = stats.filter((m) => m.is_essential && hasWorkLeft(m) && m.id !== active?.id);

  const shown = new Set<string>([active?.id ?? "", ...essentials.map((m) => m.id)]);
  const trackSections = myTracks
    .map(({ track, modules }) => {
      const all = modules;
      const list = modules.filter((m) => {
        if (shown.has(m.id)) return false;
        shown.add(m.id);
        return true;
      });
      return { track, list, finishedCount: all.filter((m) => m.done >= m.total).length, totalCount: all.length };
    })
    .filter((sec) => sec.list.length > 0);

  const fallback = myTracks.length === 0 ? stats.filter((m) => !shown.has(m.id)) : [];

  return (
    <div>
      <p style={{ color: "var(--muted)", fontWeight: 800, marginBottom: 4 }}>
        {name ? `Hi ${name}` : "Welcome back"}
      </p>

      {active && currentLesson ? (
        <Link href={`/learn/module/${active.id}`} className="lp-hero" style={{ display: "block", textDecoration: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <p style={{ opacity: 0.8, fontWeight: 800, fontSize: 13 }}>
                {active.done === 0 ? "Start here" : "Continue"} · {active.title}
              </p>
              <p style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{currentLesson.title}</p>
              <p style={{ opacity: 0.85, fontSize: 13, marginTop: 4 }}>
                Lesson {currentLesson.position} of {active.total}
                {currentLesson.est_minutes ? ` · ${currentLesson.est_minutes} min` : ""}
              </p>
            </div>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: "#fff",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              ▶
            </div>
          </div>
          <RoadRow lessons={active.lessons} done={done} currentId={currentLesson.id} onDark />
        </Link>
      ) : (
        <div className="lp-hero">
          <p style={{ fontSize: 22, fontWeight: 800 }}>All caught up</p>
          <p style={{ opacity: 0.85, marginTop: 6 }}>You finished every lesson. New modules are coming.</p>
        </div>
      )}

      {essentials.length > 0 && (
        <>
          <p className="lp-section-title">Everyone should take this</p>
          <div className="lp-grid">
            {essentials.map((m) => (
              <ModuleCard key={m.id} m={m} done={done} badge="Recommended" />
            ))}
          </div>
        </>
      )}

      {!sub && (
        <div className="lp-card" style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 800, color: "var(--ink)" }}>Free plan</p>
            <p style={{ fontSize: 13, color: "var(--muted)" }}>Unlock every Pro lesson with Scrbb Pro.</p>
          </div>
          <Link href="/learn/plans" className="lp-btn lp-btn--streak lp-btn--auto">
            Upgrade
          </Link>
        </div>
      )}

      {trackSections.map(({ track, list, finishedCount, totalCount }) => (
        <div key={track.id} style={{ marginTop: 28 }}>
          <div className="lp-track-header">
            <div className="lp-track-header__icon" style={{ background: track.cover_color ?? "var(--primary)" }}>
              <CoverIcon name={track.cover_icon ?? "book"} size={18} color="#fff" />
            </div>
            <div>
              <p style={{ fontSize: 18, fontWeight: 800, color: "var(--ink)" }}>{track.title}</p>
              <p style={{ fontSize: 13, color: "var(--muted)" }}>
                {finishedCount} of {totalCount} {totalCount === 1 ? "module" : "modules"} done
              </p>
            </div>
          </div>
          <div className="lp-grid">
            {list.map((m) => (
              <ModuleCard key={m.id} m={m} done={done} />
            ))}
          </div>
        </div>
      ))}

      {fallback.length > 0 && (
        <>
          <p className="lp-section-title">More to learn</p>
          <div className="lp-grid">
            {fallback.map((m) => (
              <ModuleCard key={m.id} m={m} done={done} />
            ))}
          </div>
        </>
      )}

      {otherTracks.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <p className="lp-section-title">Explore more</p>
          <div className="lp-chip-row">
            {otherTracks.map((t) => (
              <Link key={t.id} href="/learn/explore" className="lp-chip">
                <span className="lp-chip__icon" style={{ background: t.cover_color ?? "var(--primary)" }}>
                  <CoverIcon name={t.cover_icon ?? "book"} size={16} color="#fff" />
                </span>
                {t.title}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ModuleCard({ m, done, badge }: { m: ModStat; done: Set<string>; badge?: string }) {
  const finished = m.done >= m.total;
  const started = m.done > 0;
  const pct = Math.round((m.done / m.total) * 100);
  const label = finished ? "Review" : started ? "Continue" : "Start";

  return (
    <Link href={`/learn/module/${m.id}`} className="lp-course-card">
      <div className="lp-course-card__cover">
        <ModuleCover color={m.cover_color ?? "var(--primary)"} icon={m.cover_icon} height={120} radius={0} />
        {badge && (
          <span className="lp-course-card__badge lp-tag lp-tag--free">{badge}</span>
        )}
        {m.is_paid && (
          <span
            className="lp-tag lp-tag--pro"
            style={{ position: "absolute", top: 10, right: 10, boxShadow: "var(--shadow-sm)" }}
          >
            Pro
          </span>
        )}
      </div>
      <div className="lp-course-card__body">
        <p className="lp-course-card__title">{m.title}</p>
        <div className="lp-progress">
          <div className="lp-progress__fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="lp-course-card__meta">
          {m.done} of {m.total} lessons · {pct}%
        </p>
        <div className={`lp-btn ${finished ? "lp-btn--success" : ""} lp-course-card__cta`}>{label}</div>
      </div>
    </Link>
  );
}

function RoadRow({ lessons, done, currentId, onDark }: { lessons: Lesson[]; done: Set<string>; currentId?: string; onDark?: boolean }) {
  return (
    <div className="lp-road">
      {lessons.map((l, i) => {
        const isDone = done.has(l.id);
        const isCurrent = l.id === currentId;
        const last = i === lessons.length - 1;
        return (
          <div key={l.id} style={{ display: "flex", alignItems: "center", flex: last ? "0 0 auto" : 1 }}>
            <div
              className={`lp-road__dot ${isDone ? "lp-road__dot--done" : ""} ${isCurrent ? "lp-road__dot--current" : ""}`}
              style={onDark ? { background: isDone ? "#fff" : "rgba(255,255,255,0.3)", borderColor: isCurrent ? "#fff" : undefined } : undefined}
            >
              {isDone && "✓"}
            </div>
            {!last && (
              <div
                className={`lp-road__connector ${isDone ? "lp-road__connector--done" : ""}`}
                style={onDark ? { background: isDone ? "#fff" : "rgba(255,255,255,0.3)" } : undefined}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
