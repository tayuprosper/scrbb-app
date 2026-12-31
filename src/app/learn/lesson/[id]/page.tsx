"use client";

import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import LessonSections from "@/components/learn/LessonSections";
import type { Section } from "@/lib/sections";

type Lesson = {
  id: string;
  title: string;
  position: number;
  est_minutes: number | null;
  sections: Section[];
  modules: { title: string } | { title: string }[] | null;
};

export default function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const supabase = createClient();
  const router = useRouter();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(0);
  const [reachedEnd, setReachedEnd] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase
      .from("lessons")
      .select("id, title, position, est_minutes, sections, modules(title)")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setLesson(data as unknown as Lesson);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    function checkFits() {
      const el = contentRef.current;
      if (el && el.scrollHeight <= el.clientHeight + 40) setReachedEnd(true);
    }
    checkFits();
    window.addEventListener("resize", checkFits);
    return () => window.removeEventListener("resize", checkFits);
  }, [lesson]);

  function onScroll() {
    const el = contentRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) {
      setScrolled(1);
      setReachedEnd(true);
      return;
    }
    const ratio = Math.min(1, Math.max(0, el.scrollTop / max));
    setScrolled(ratio);
    if (ratio >= 0.9) setReachedEnd(true);
  }

  function close() {
    router.back();
  }

  if (error) {
    return (
      <div className="lp-center">
        <p>Could not load this lesson.</p>
        <p>{error}</p>
        <button className="lp-btn lp-btn--auto" onClick={close}>
          Go back
        </button>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="lp-center">
        <div className="lp-spinner" />
      </div>
    );
  }

  const moduleTitle = Array.isArray(lesson.modules) ? lesson.modules[0]?.title : lesson.modules?.title;

  return (
    <div className="lp-narrow">
      <div className="lp-lesson-topbar" style={{ margin: "-24px -20px 0", top: 65 }}>
        <button onClick={close} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18 }}>
          ✕
        </button>
        <div className="lp-progress" style={{ flex: 1 }}>
          <div className="lp-progress__fill" style={{ width: `${Math.round(scrolled * 100)}%` }} />
        </div>
        <span style={{ fontSize: 11, fontWeight: 800, color: "var(--muted)" }}>L{lesson.position}</span>
      </div>

      <div ref={contentRef} onScroll={onScroll} style={{ maxHeight: "calc(100vh - 200px)", overflowY: "auto", paddingTop: 10 }}>
        <p style={{ color: "var(--primary)", fontWeight: 800, fontSize: 13 }}>{moduleTitle ?? "Lesson"}</p>
        <h1 className="lp-lesson-title">{lesson.title}</h1>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 10 }}>⏱ {lesson.est_minutes ?? 5} min read</p>

        <LessonSections sections={lesson.sections} />
        <div style={{ height: 24 }} />
      </div>

      <div className="lp-lesson-bottom" style={{ margin: "0 -20px -24px" }}>
        {reachedEnd ? (
          <Link href={`/learn/quiz/${lesson.id}`} className="lp-btn">
            Take the quiz
          </Link>
        ) : (
          <div className="lp-btn lp-btn--ghost" style={{ cursor: "default" }}>
            ↓ Keep reading
          </div>
        )}
      </div>
    </div>
  );
}
