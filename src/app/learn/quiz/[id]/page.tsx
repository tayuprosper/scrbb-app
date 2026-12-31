"use client";

import { Suspense, use, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/useAuth";

type Question = {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string | null;
};

const PASS_MARK = 70;
const QUESTIONS_PER_QUIZ = 5;
const LETTERS = ["A", "B", "C", "D", "E", "F"];

function pickRandom<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

export default function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="lp-center"><div className="lp-spinner" /></div>}>
      <QuizForm params={params} />
    </Suspense>
  );
}

function QuizForm({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const supabase = createClient();
  const { session } = useAuth();
  const router = useRouter();

  const attemptMode = mode === "direct" ? "direct" : "after_lesson";

  const [questions, setQuestions] = useState<Question[]>([]);
  const [moduleId, setModuleId] = useState<string | null>(null);
  const [current, setCurrent] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const [qRes, lRes] = await Promise.all([
        supabase.from("quiz_questions").select("id, question, options, correct_index, explanation").eq("lesson_id", id),
        supabase.from("lesson_outline").select("module_id").eq("id", id).single(),
      ]);

      if (qRes.error) setError(qRes.error.message);
      else setQuestions(pickRandom((qRes.data ?? []) as Question[], QUESTIONS_PER_QUIZ));
      setModuleId(lRes.data?.module_id ?? null);
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function goToModule() {
    if (moduleId) router.replace(`/learn/module/${moduleId}`);
    else router.replace("/learn/explore");
  }

  if (loading) {
    return (
      <div className="lp-center">
        <div className="lp-spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="lp-center">
        <p>Could not load this quiz</p>
        <p>{error}</p>
        <button className="lp-btn lp-btn--auto" onClick={goToModule}>
          Go back
        </button>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="lp-center">
        <p>No questions yet</p>
        <p>This lesson&apos;s quiz isn&apos;t ready.</p>
        <button className="lp-btn lp-btn--auto" onClick={goToModule}>
          Go back
        </button>
      </div>
    );
  }

  const score = Math.round((correctCount / questions.length) * 100);
  const passed = score >= PASS_MARK;

  function choose(index: number) {
    if (picked !== null) return;
    setPicked(index);
    if (index === questions[current].correct_index) setCorrectCount((c) => c + 1);
  }

  async function next() {
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
      setPicked(null);
      return;
    }
    setSaving(true);
    await saveResult();
    setSaving(false);
    setFinished(true);
  }

  async function saveResult() {
    const userId = session!.user.id;
    const finalScore = Math.round((correctCount / questions.length) * 100);
    const didPass = finalScore >= PASS_MARK;

    await supabase.from("quiz_attempts").insert({
      user_id: userId,
      lesson_id: id,
      mode: attemptMode,
      score: finalScore,
      passed: didPass,
    });

    const { data: existing } = await supabase
      .from("lesson_progress")
      .select("attempts, best_score, status")
      .eq("user_id", userId)
      .eq("lesson_id", id)
      .maybeSingle();

    const attempts = (existing?.attempts ?? 0) + 1;
    const best = Math.max(existing?.best_score ?? 0, finalScore);
    const alreadyDone = existing?.status === "completed";

    await supabase.from("lesson_progress").upsert({
      user_id: userId,
      lesson_id: id,
      status: alreadyDone || didPass ? "completed" : "in_progress",
      completed_via: alreadyDone ? undefined : didPass ? (attemptMode === "direct" ? "direct_quiz" : "lesson") : undefined,
      best_score: best,
      attempts,
      completed_at: didPass && !alreadyDone ? new Date().toISOString() : undefined,
      updated_at: new Date().toISOString(),
    });
  }

  if (finished) {
    return (
      <div style={{ textAlign: "center", paddingTop: 40 }}>
        <div
          className="lp-score-circle"
          style={{ background: passed ? "var(--success)" : "#D64545", boxShadow: `0 5px 0 ${passed ? "var(--success-dark)" : "#B23A3A"}` }}
        >
          <span style={{ fontSize: 36 }}>{passed ? "🏆" : "↻"}</span>
        </div>
        <p className="lp-score-text">{score}%</p>
        <span className="lp-tag" style={passed ? { background: "var(--success-soft)", color: "var(--success-dark)" } : { background: "#FDE8E8", color: "#B23A3A" }}>
          {passed ? "Passed" : "Try again"}
        </span>
        <p style={{ color: "var(--muted)", marginTop: 16 }}>
          {correctCount} of {questions.length} correct · Pass mark {PASS_MARK}%
        </p>

        <div style={{ marginTop: 32, maxWidth: 320, margin: "32px auto 0" }}>
          {passed ? (
            <button className="lp-btn" onClick={goToModule}>
              Back to lessons
            </button>
          ) : (
            <>
              <button className="lp-btn lp-btn--streak" onClick={() => router.replace(`/learn/lesson/${id}`)}>
                Review the lesson
              </button>
              <button className="lp-btn lp-btn--ghost" style={{ marginTop: 12 }} onClick={goToModule}>
                Back to lessons
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  const q = questions[current];
  const answeredCount = current + (picked !== null ? 1 : 0);

  return (
    <div className="lp-narrow">
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <div className="lp-progress" style={{ flex: 1 }}>
          <div className="lp-progress__fill" style={{ width: `${Math.round((answeredCount / questions.length) * 100)}%` }} />
        </div>
        <span className="lp-tag">
          {current + 1}/{questions.length}
        </span>
      </div>

      <div className="lp-quiz-card">
        <span style={{ background: "#fff", color: "var(--primary)", borderRadius: 10, padding: "4px 10px", fontSize: 11, fontWeight: 800 }}>
          Question {current + 1}
        </span>
        <p style={{ fontSize: 21, fontWeight: 800, marginTop: 12 }}>{q.question}</p>
      </div>

      <div className="lp-quiz-options">
        {q.options.map((opt, i) => {
          const isCorrect = i === q.correct_index;
          const isPicked = i === picked;
          const revealed = picked !== null;
          const cls = revealed && isCorrect ? "lp-option--correct" : revealed && isPicked ? "lp-option--wrong" : "";

          return (
            <button key={i} className={`lp-option ${cls}`} disabled={revealed} onClick={() => choose(i)}>
              <span className="lp-option__letter">{LETTERS[i]}</span>
              <span style={{ flex: 1 }}>{opt}</span>
              {revealed && isCorrect && <span>✓</span>}
              {revealed && isPicked && !isCorrect && <span>✕</span>}
            </button>
          );
        })}
      </div>

      {picked !== null && q.explanation && (
        <div className="lp-explanation">
          <span aria-hidden="true">💡</span>
          <p>{q.explanation}</p>
        </div>
      )}

      {picked !== null && (
        <div style={{ marginTop: 20 }}>
          <button className="lp-btn" disabled={saving} onClick={next}>
            {saving ? "Saving..." : current + 1 < questions.length ? "Next question" : "See results"}
          </button>
        </div>
      )}
    </div>
  );
}
