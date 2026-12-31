"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/useAuth";
import ModuleCover from "@/components/ModuleCover";
import { CoverIcon } from "@/lib/icon-map";

type Option<T extends string | number> = { value: T; label: string; hint?: string; icon: string };

const SITUATIONS: Option<string>[] = [
  { value: "student", label: "Student", hint: "At university or school", icon: "school" },
  { value: "graduate", label: "Recent graduate", hint: "Finished my studies", icon: "briefcase" },
  { value: "working", label: "Working professional", hint: "Employed in a company", icon: "briefcase" },
  { value: "teacher", label: "Teacher", hint: "I teach or train people", icon: "school" },
  { value: "business_owner", label: "Business owner", hint: "I run my own business", icon: "cash" },
  { value: "exploring", label: "Just exploring", hint: "Curious to learn", icon: "sparkles" },
];

const GOALS: Option<string>[] = [
  { value: "get_job", label: "Get a job", icon: "briefcase" },
  { value: "grow_business", label: "Grow my business", icon: "trending-up" },
  { value: "level_up", label: "Level up at work", icon: "rocket" },
  { value: "switch_careers", label: "Switch careers", icon: "trending-up" },
  { value: "just_learn", label: "Just learning", icon: "bulb" },
];

const DAILY: Option<number>[] = [
  { value: 5, label: "5 min a day", hint: "Casual", icon: "book" },
  { value: 10, label: "10 min a day", hint: "Regular", icon: "book" },
  { value: 15, label: "15 min a day", hint: "Serious", icon: "rocket" },
  { value: 20, label: "20 min a day", hint: "Intense", icon: "rocket" },
];

type Track = { id: string; title: string; tagline: string | null; cover_color: string | null; cover_icon: string | null };
type Mod = {
  id: string;
  title: string;
  description: string | null;
  is_paid: boolean;
  cover_color: string | null;
  cover_icon: string | null;
  cover_image_url: string | null;
};
type Plan = { module: Mod | null; trackTitle: string | null; essential: Mod | null };

const QUESTION_STEPS = 4;
const MOD_FIELDS = "id, title, description, is_paid, cover_color, cover_icon, cover_image_url";

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const { session, refreshProfile } = useAuth();
  const uid = session?.user.id;

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [situation, setSituation] = useState<string | null>(null);
  const [goal, setGoal] = useState<string | null>(null);
  const [interests, setInterests] = useState<string[]>([]);
  const [daily, setDaily] = useState<number | null>(null);

  const [tracks, setTracks] = useState<Track[] | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!uid) return;
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", uid)
      .maybeSingle()
      .then(({ data }) => {
        const first = (data?.full_name ?? "").trim().split(" ")[0];
        setName(first && first !== "New" ? first : "");
      });

    supabase
      .from("tracks")
      .select("id, title, tagline, cover_color, cover_icon")
      .eq("is_published", true)
      .order("position")
      .order("title")
      .then(({ data }) => setTracks((data ?? []) as Track[]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  useEffect(() => {
    if (step === 5) buildPlan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  async function buildPlan() {
    setPlan(null);
    const ordered = (tracks ?? []).filter((t) => interests.includes(t.id));

    const [links, essential] = await Promise.all([
      ordered.length
        ? supabase
            .from("track_modules")
            .select(`track_id, position, modules(${MOD_FIELDS})`)
            .in(
              "track_id",
              ordered.map((t) => t.id)
            )
            .order("position")
        : Promise.resolve({ data: [] as Array<{ track_id: string; modules: Mod | Mod[] | null }> }),
      supabase.from("modules").select(MOD_FIELDS).eq("is_essential", true).eq("is_published", true).limit(1).maybeSingle(),
    ]);

    let first: Mod | null = null;
    let trackTitle: string | null = null;
    for (const t of ordered) {
      const row = (links.data ?? []).find((l) => l.track_id === t.id && l.modules);
      if (row) {
        first = (Array.isArray(row.modules) ? row.modules[0] : row.modules) as Mod;
        trackTitle = t.title;
        break;
      }
    }

    const ess = (essential.data as Mod | null) ?? null;
    setPlan({ module: first, trackTitle, essential: ess && ess.id !== first?.id ? ess : null });
  }

  async function finish(goTo: "module" | "home") {
    if (!uid) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        situation,
        goal,
        interests,
        daily_minutes: daily,
        onboarded_at: new Date().toISOString(),
      })
      .eq("id", uid);

    if (error) {
      setSaving(false);
      alert("Could not save. Check your internet connection and try again.");
      return;
    }

    await refreshProfile();
    if (goTo === "module" && plan?.module) router.push(`/learn/module/${plan.module.id}`);
    else router.push("/learn");
    router.refresh();
  }

  function toggleInterest(id: string) {
    setInterests((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  }

  const canContinue =
    step === 0 ||
    (step === 1 && !!situation) ||
    (step === 2 && !!goal) ||
    (step === 3 && (interests.length > 0 || tracks?.length === 0)) ||
    (step === 4 && !!daily);

  const buttonLabel = step === 0 ? "Let's go" : step === 3 && interests.length > 1 ? `Continue with ${interests.length}` : "Continue";

  return (
    <div style={{ maxWidth: 520, margin: "0 auto" }}>
      {step >= 1 && step <= QUESTION_STEPS && (
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
          <button
            onClick={() => setStep(step - 1)}
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "var(--muted)" }}
            aria-label="Back"
          >
            ←
          </button>
          <div className="lp-progress" style={{ flex: 1 }}>
            <div className="lp-progress__fill" style={{ width: `${(step / QUESTION_STEPS) * 100}%`, background: "var(--primary)" }} />
          </div>
        </div>
      )}

      {step === 0 && (
        <div style={{ textAlign: "center", paddingTop: 20 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 28,
              background: "var(--primary)",
              color: "#fff",
              fontSize: 52,
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto",
              transform: "rotate(-6deg)",
              boxShadow: "0 6px 0 var(--primary-dark)",
            }}
          >
            S
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--ink)", marginTop: 32 }}>
            {name ? `Welcome, ${name}!` : "Welcome to Scrbb!"}
          </h1>
          <p style={{ color: "var(--muted)", marginTop: 10 }}>
            Practical skills for life and work in Cameroon, at your own pace. Answer 4 quick questions and we&apos;ll
            build your plan.
          </p>
        </div>
      )}

      {step === 1 && (
        <Question title="What best describes you?" subtitle="This helps us pick the right starting point.">
          {SITUATIONS.map((o) => (
            <OptionCard key={o.value} option={o} selected={situation === o.value} onClick={() => setSituation(o.value)} />
          ))}
        </Question>
      )}

      {step === 2 && (
        <Question title="What do you want from Scrbb?" subtitle="Pick the one that matters most right now.">
          {GOALS.map((o) => (
            <OptionCard key={o.value} option={o} selected={goal === o.value} onClick={() => setGoal(o.value)} />
          ))}
        </Question>
      )}

      {step === 3 && (
        <Question title="What interests you?" subtitle="Pick one or more. You can change this later.">
          {tracks === null ? (
            <div className="lp-spinner" style={{ margin: "24px auto" }} />
          ) : tracks.length === 0 ? (
            <p style={{ color: "var(--muted)" }}>Courses are on their way. Continue and we&apos;ll show you everything available.</p>
          ) : (
            tracks.map((t) => (
              <button
                key={t.id}
                className={`lp-option-card ${interests.includes(t.id) ? "lp-option-card--selected" : ""}`}
                onClick={() => toggleInterest(t.id)}
                type="button"
              >
                <div className="lp-option-card__icon" style={{ background: t.cover_color ?? undefined }}>
                  <CoverIcon name={t.cover_icon} size={22} color="#fff" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 800, color: "var(--ink)" }}>{t.title}</p>
                  {t.tagline && <p style={{ fontSize: 13, color: "var(--muted)" }}>{t.tagline}</p>}
                </div>
                <div className={`lp-checkbox ${interests.includes(t.id) ? "lp-checkbox--checked" : ""}`}>
                  {interests.includes(t.id) && "✓"}
                </div>
              </button>
            ))
          )}
        </Question>
      )}

      {step === 4 && (
        <Question title="Set a daily goal" subtitle="Small steps every day beat long sessions once a month.">
          {DAILY.map((o) => (
            <OptionCard key={o.value} option={o} selected={daily === o.value} onClick={() => setDaily(o.value)} />
          ))}
        </Question>
      )}

      {step === 5 && (
        <PlanReady
          name={name}
          plan={plan}
          daily={daily}
        />
      )}

      <div style={{ marginTop: 24 }}>
        {step < 5 ? (
          <button className="lp-btn" disabled={!canContinue} onClick={() => setStep(step + 1)}>
            {buttonLabel}
          </button>
        ) : (
          <>
            <button
              className="lp-btn"
              disabled={saving || plan === null}
              onClick={() => finish(plan?.module ? "module" : "home")}
            >
              {saving ? "Saving..." : plan?.module ? "Start learning" : "Go to home"}
            </button>
            {plan?.module && (
              <button
                className="lp-btn"
                style={{ background: "none", boxShadow: "none", color: "var(--primary)", marginTop: 8 }}
                disabled={saving}
                onClick={() => finish("home")}
              >
                Explore on my own
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Question({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--ink)" }}>{title}</h1>
      <p style={{ color: "var(--muted)", marginTop: 6, marginBottom: 20 }}>{subtitle}</p>
      <div>{children}</div>
    </div>
  );
}

function OptionCard<T extends string | number>({
  option,
  selected,
  onClick,
}: {
  option: Option<T>;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className={`lp-option-card ${selected ? "lp-option-card--selected" : ""}`} onClick={onClick}>
      <div className="lp-option-card__icon">
        <CoverIcon name={option.icon} size={22} />
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontWeight: 800, color: "var(--ink)" }}>{option.label}</p>
        {option.hint && <p style={{ fontSize: 13, color: "var(--muted)" }}>{option.hint}</p>}
      </div>
      <div className="lp-radio">{selected && <div className="lp-radio__dot" />}</div>
    </button>
  );
}

function PlanReady({ name, plan, daily }: { name: string; plan: Plan | null; daily: number | null }) {
  if (!plan) {
    return (
      <div style={{ textAlign: "center", paddingTop: 60 }}>
        <div className="lp-spinner" style={{ margin: "0 auto" }} />
        <p style={{ color: "var(--muted)", marginTop: 16 }}>Building your plan...</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ textAlign: "center", marginTop: 16 }}>
        <div
          style={{
            width: 76,
            height: 76,
            borderRadius: "50%",
            background: "var(--success)",
            color: "#fff",
            fontSize: 32,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto",
            boxShadow: "0 5px 0 var(--success-dark)",
          }}
        >
          ✓
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--ink)", marginTop: 20 }}>
          {name ? `Your plan is ready, ${name}!` : "Your plan is ready!"}
        </h1>
        {daily && <p style={{ color: "var(--muted)", marginTop: 6 }}>{daily} minutes a day. Come back daily to build your streak.</p>}
      </div>

      {plan.module ? (
        <div className="lp-card" style={{ marginTop: 28, padding: 8 }}>
          <ModuleCover color={plan.module.cover_color ?? "var(--primary)"} icon={plan.module.cover_icon} height={120} />
          <div style={{ padding: 16 }}>
            {plan.trackTitle && <p style={{ color: "var(--primary)", fontWeight: 800, fontSize: 13 }}>{plan.trackTitle}</p>}
            <p style={{ fontSize: 20, fontWeight: 800, color: "var(--ink)", marginTop: 4 }}>{plan.module.title}</p>
            {plan.module.description && <p style={{ color: "var(--muted)", marginTop: 6 }}>{plan.module.description}</p>}
            {plan.module.is_paid && <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 10 }}>Pro course. The first 3 lessons are free.</p>}
          </div>
        </div>
      ) : (
        <p style={{ color: "var(--muted)", textAlign: "center", marginTop: 24 }}>
          We&apos;re still adding courses for your interests. Explore what&apos;s available now.
        </p>
      )}

      {plan.essential && (
        <div className="lp-essential" style={{ marginTop: 20 }}>
          <div className="lp-essential__icon" style={{ background: plan.essential.cover_color ?? "var(--success)" }}>
            <CoverIcon name={plan.essential.cover_icon ?? "shield-checkmark"} size={20} color="#fff" />
          </div>
          <div>
            <p style={{ fontSize: 13, color: "var(--muted)" }}>Everyone should take this</p>
            <p style={{ fontWeight: 800, color: "var(--ink)" }}>
              {plan.essential.title}
              {!plan.essential.is_paid && "  ·  Free"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
