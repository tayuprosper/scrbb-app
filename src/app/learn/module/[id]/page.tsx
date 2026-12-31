"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/useAuth";
import ModuleCover from "@/components/ModuleCover";

type Lesson = {
  id: string;
  position: number;
  title: string;
  est_minutes: number | null;
  is_free_preview: boolean;
  module_is_paid: boolean;
};
type Mod = {
  title: string;
  description: string | null;
  level: string | null;
  is_paid: boolean;
  cover_color: string | null;
  cover_icon: string | null;
  cover_image_url: string | null;
};
type Progress = { status: "not_started" | "in_progress" | "completed"; best_score: number | null };

export default function ModuleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const supabase = createClient();
  const { session } = useAuth();
  const router = useRouter();

  const [mod, setMod] = useState<Mod | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<Record<string, Progress>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPro, setIsPro] = useState(false);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);

  useEffect(() => {
    const uid = session?.user.id;
    if (!uid) return;

    async function load() {
      setLoading(true);
      setError(null);

      const [m, outline, prog, sub] = await Promise.all([
        supabase.from("modules").select("title, description, level, is_paid, cover_color, cover_icon, cover_image_url").eq("id", id).maybeSingle(),
        supabase.from("lesson_outline").select("id, position, title, est_minutes, is_free_preview, module_is_paid").eq("module_id", id).order("position"),
        supabase.from("lesson_progress").select("lesson_id, status, best_score").eq("user_id", uid!),
        supabase
          .from("subscriptions")
          .select("id")
          .eq("user_id", uid!)
          .eq("status", "active")
          .gt("expires_at", new Date().toISOString())
          .limit(1)
          .maybeSingle(),
      ]);

      if (m.error) {
        setError(m.error.message);
        setLoading(false);
        return;
      }
      if (!m.data) {
        setError(`Module not found. (ID: ${id})`);
        setLoading(false);
        return;
      }

      setMod(m.data as Mod);
      setLessons(outline.data ?? []);
      setIsPro(!!sub.data);

      const map: Record<string, Progress> = {};
      (prog.data ?? []).forEach((p) => {
        map[p.lesson_id] = { status: p.status, best_score: p.best_score };
      });
      setProgress(map);
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, session?.user.id]);

  if (error) {
    return (
      <div className="lp-center">
        <p>{error}</p>
        <button className="lp-btn lp-btn--auto" onClick={() => router.push("/learn/explore")}>
          Go back
        </button>
      </div>
    );
  }

  if (loading || !mod) {
    return (
      <div className="lp-center">
        <div className="lp-spinner" />
      </div>
    );
  }

  const isDone = (l: Lesson) => progress[l.id]?.status === "completed";
  const sequenceUnlocked = (index: number) => index === 0 || isDone(lessons[index - 1]);
  const planUnlocked = (l: Lesson) => !l.module_is_paid || l.is_free_preview || isPro;
  const isUnlocked = (l: Lesson, index: number) => sequenceUnlocked(index) && planUnlocked(l);

  const doneCount = lessons.filter(isDone).length;
  const pct = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;
  const finished = lessons.length > 0 && doneCount === lessons.length;

  const currentIndex = lessons.findIndex((l) => !isDone(l));
  const current = currentIndex >= 0 ? lessons[currentIndex] : null;

  function openLesson(l: Lesson, index: number, e: React.MouseEvent) {
    if (!sequenceUnlocked(index)) {
      e.preventDefault();
      setLockedMessage(`Finish "${lessons[index - 1].title}" first.`);
      return;
    }
    if (!planUnlocked(l)) {
      e.preventDefault();
      setLockedMessage("pro");
    }
  }

  return (
    <div className="lp-narrow">
      <Link href="/learn" style={{ color: "var(--muted)", fontSize: 14, fontWeight: 800, textDecoration: "none" }}>
        ← Back
      </Link>

      <div className="lp-card" style={{ marginTop: 14 }}>
        <ModuleCover color={mod.cover_color ?? "var(--primary)"} icon={mod.cover_icon} height={130} radius={18} />

        <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
          {mod.level && <span className="lp-tag" style={{ textTransform: "capitalize" }}>{mod.level}</span>}
          <span className="lp-tag">{lessons.length} lessons</span>
          {mod.is_paid && <span className="lp-tag lp-tag--pro">Pro</span>}
        </div>

        <h1 style={{ fontSize: 24, fontWeight: 800, color: "var(--ink)", marginTop: 14 }}>{mod.title}</h1>
        {mod.description && <p style={{ color: "var(--muted)", marginTop: 8 }}>{mod.description}</p>}
        {mod.is_paid && !isPro && (
          <p style={{ color: "var(--streak)", marginTop: 10, fontSize: 14 }}>
            First 3 lessons are free. Upgrade to unlock the rest.
          </p>
        )}

        <div style={{ marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
            <span style={{ color: "var(--muted)" }}>Progress</span>
            <span style={{ color: "var(--ink)", fontWeight: 800 }}>
              {doneCount} / {lessons.length} · {pct}%
            </span>
          </div>
          <div className="lp-progress">
            <div className="lp-progress__fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <p className="lp-section-title">Lessons</p>

      {lessons.map((l, index) => {
        const done = isDone(l);
        const unlocked = isUnlocked(l, index);
        const seqOk = sequenceUnlocked(index);
        const planOk = planUnlocked(l);
        const isProLocked = seqOk && !planOk;
        const isCurrent = current?.id === l.id;
        const score = progress[l.id]?.best_score;

        const circleClass = done
          ? "lp-lesson-row__circle--done"
          : isProLocked
            ? "lp-lesson-row__circle--pro"
            : isCurrent
              ? "lp-lesson-row__circle--current"
              : "";

        return (
          <Link
            key={l.id}
            href={unlocked ? `/learn/lesson/${l.id}` : "#"}
            onClick={(e) => openLesson(l, index, e)}
            className={`lp-lesson-row ${isCurrent && unlocked ? "lp-lesson-row--current" : ""} ${isProLocked ? "lp-lesson-row--pro" : ""} ${!unlocked && !isProLocked ? "lp-lesson-row--locked" : ""}`}
          >
            <div className={`lp-lesson-row__circle ${circleClass}`}>
              {done ? "✓" : isProLocked || !seqOk ? "🔒" : "★"}
            </div>
            <div className="lp-lesson-row__body">
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: isCurrent && unlocked ? "var(--primary)" : "var(--muted)" }}>
                  Lesson {l.position}
                </span>
                {isProLocked && <span className="lp-tag lp-tag--pro" style={{ fontSize: 9, padding: "2px 6px" }}>Pro</span>}
                {l.is_free_preview && l.module_is_paid && (
                  <span className="lp-tag lp-tag--free" style={{ fontSize: 9, padding: "2px 6px" }}>Free</span>
                )}
              </div>
              <p style={{ fontWeight: 800, color: "var(--ink)", marginTop: 2 }}>{l.title}</p>
              <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 3 }}>
                {done && score != null
                  ? `Best score ${score}% · ${l.est_minutes ?? 5} min`
                  : isProLocked
                    ? "Scrbb Pro"
                    : !seqOk
                      ? "Locked"
                      : `${l.est_minutes ?? 5} min`}
              </p>
            </div>
            {done ? (
              <span className="lp-tag lp-tag--free">Done</span>
            ) : unlocked || isProLocked ? (
              <span style={{ color: isCurrent ? "var(--primary)" : "var(--muted)" }}>›</span>
            ) : null}
          </Link>
        );
      })}

      {finished && (
        <div className="lp-card" style={{ textAlign: "center", background: "var(--success-soft)", marginTop: 10 }}>
          <p style={{ fontSize: 20, fontWeight: 800, color: "var(--ink)" }}>🏆 Module complete</p>
          <p style={{ color: "var(--muted)", marginTop: 4 }}>You finished every lesson in {mod.title}.</p>
        </div>
      )}

      {current && (
        <div style={{ position: "sticky", bottom: 16, marginTop: 20 }}>
          <Link
            href={planUnlocked(current) ? `/learn/lesson/${current.id}` : "/learn/plans"}
            className="lp-btn"
          >
            {doneCount === 0 ? "Start module" : "Continue"}
          </Link>
        </div>
      )}

      {lockedMessage && (
        <div className="lp-center" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 50 }} onClick={() => setLockedMessage(null)}>
          <div className="lp-card" style={{ background: "#fff", maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
            {lockedMessage === "pro" ? (
              <>
                <p style={{ fontWeight: 800, fontSize: 18, color: "var(--ink)" }}>Scrbb Pro lesson</p>
                <p style={{ color: "var(--muted)", marginTop: 8 }}>This lesson is part of Scrbb Pro. Upgrade to unlock it.</p>
                <Link href="/learn/plans" className="lp-btn" style={{ marginTop: 16 }}>
                  See plans
                </Link>
                <button className="lp-btn lp-btn--ghost" style={{ marginTop: 10 }} onClick={() => setLockedMessage(null)}>
                  Not now
                </button>
              </>
            ) : (
              <>
                <p style={{ fontWeight: 800, fontSize: 18, color: "var(--ink)" }}>Locked</p>
                <p style={{ color: "var(--muted)", marginTop: 8 }}>{lockedMessage}</p>
                <button className="lp-btn" style={{ marginTop: 16 }} onClick={() => setLockedMessage(null)}>
                  OK
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
