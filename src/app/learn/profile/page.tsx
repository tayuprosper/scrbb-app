"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/useAuth";
import { uploadAvatar, removeAvatar } from "@/lib/avatar";

type Stats = { lessons: number; minutes: number; modules: number };

export default function ProfilePage() {
  const supabase = createClient();
  const { session } = useAuth();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats>({ lessons: 0, minutes: 0, modules: 0 });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [hasSub, setHasSub] = useState(false);

  const user = session?.user;

  useEffect(() => {
    if (!user) return;

    async function load() {
      const [profile, outline, prog, sub] = await Promise.all([
        supabase.from("profiles").select("full_name, avatar_url").eq("id", user!.id).single(),
        supabase.from("lesson_outline").select("id, module_id, est_minutes"),
        supabase.from("lesson_progress").select("lesson_id, status").eq("user_id", user!.id),
        supabase
          .from("subscriptions")
          .select("id")
          .eq("user_id", user!.id)
          .eq("status", "active")
          .gt("expires_at", new Date().toISOString())
          .limit(1)
          .maybeSingle(),
      ]);

      setFullName(profile.data?.full_name ?? "");
      setAvatarUrl(profile.data?.avatar_url ?? null);
      setHasSub(!!sub.data);

      const done = new Set((prog.data ?? []).filter((p) => p.status === "completed").map((p) => p.lesson_id));
      const lessons = outline.data ?? [];
      const doneLessons = lessons.filter((l) => done.has(l.id));

      const byModule: Record<string, { total: number; done: number }> = {};
      lessons.forEach((l) => {
        byModule[l.module_id] ??= { total: 0, done: 0 };
        byModule[l.module_id].total += 1;
        if (done.has(l.id)) byModule[l.module_id].done += 1;
      });
      const finished = Object.values(byModule).filter((m) => m.total > 0 && m.done === m.total).length;

      setStats({
        lessons: doneLessons.length,
        minutes: doneLessons.reduce((sum, l) => sum + (l.est_minutes ?? 5), 0),
        modules: finished,
      });
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  async function saveName() {
    const clean = draft.trim();
    if (clean.length < 2) {
      alert("Please enter your full name.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ full_name: clean }).eq("id", user!.id);
    setSaving(false);
    if (error) {
      alert(error.message);
      return;
    }
    setFullName(clean);
    setEditing(false);
  }

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !user) return;
    setUploading(true);
    const result = await uploadAvatar(user.id, file);
    setUploading(false);
    if (result.error) alert(result.error);
    else if (result.url) setAvatarUrl(result.url);
  }

  async function deletePhoto() {
    if (!user) return;
    setUploading(true);
    const result = await removeAvatar(user.id);
    setUploading(false);
    if (result.error) alert(result.error);
    else setAvatarUrl(null);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/");
    router.refresh();
  }

  if (loading || !user) {
    return (
      <div className="lp-center">
        <div className="lp-spinner" />
      </div>
    );
  }

  const joined = new Date(user.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <div className="lp-narrow">
      <div className="lp-profile-header">
        <div className="lp-avatar-big" style={{ cursor: "pointer" }} onClick={() => fileRef.current?.click()}>
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt="" />
          ) : (
            (fullName || "L").charAt(0).toUpperCase()
          )}
          {uploading && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div className="lp-spinner" style={{ width: 20, height: 20, borderColor: "rgba(255,255,255,0.4)", borderTopColor: "#fff" }} />
            </div>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={onPickFile} />
        {avatarUrl && (
          <button onClick={deletePhoto} style={{ background: "none", border: "none", color: "#fff", opacity: 0.8, fontSize: 12, marginTop: 6, cursor: "pointer" }}>
            Remove photo
          </button>
        )}

        <p style={{ fontSize: 24, fontWeight: 800, marginTop: 8 }}>{fullName}</p>
        <p style={{ opacity: 0.85, fontSize: 13, marginTop: 4 }}>{user.email}</p>
        <p style={{ opacity: 0.7, fontSize: 13, marginTop: 2 }}>Member since {joined}</p>
      </div>

      <div className="lp-stats-row">
        <Stat value={stats.lessons} label="Lessons" />
        <Stat value={stats.minutes} label="Minutes" />
        <Stat value={stats.modules} label="Modules" />
      </div>

      <p className="lp-section-title">Plan</p>
      <div className="lp-card" style={{ display: "flex", alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 800, color: "var(--ink)" }}>{hasSub ? "Scrbb Pro" : "Free plan"}</p>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>
            {hasSub ? "Every Pro lesson is unlocked." : "Advanced lessons are available with Scrbb Pro."}
          </p>
        </div>
        {!hasSub && (
          <a href="/learn/plans" className="lp-btn lp-btn--auto">
            Upgrade
          </a>
        )}
      </div>

      <p className="lp-section-title">Account</p>
      <div className="lp-list">
        <div className="lp-list__row" style={{ cursor: "pointer" }} onClick={() => { setDraft(fullName); setEditing(true); }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 800, color: "var(--ink)" }}>Edit name</p>
            <p style={{ fontSize: 13, color: "var(--muted)" }}>Appears on your certificates</p>
          </div>
          <span style={{ color: "var(--muted)" }}>›</span>
        </div>
        <div className="lp-list__row">
          <div>
            <p style={{ fontWeight: 800, color: "var(--ink)" }}>Email</p>
            <p style={{ fontSize: 13, color: "var(--muted)" }}>{user.email}</p>
          </div>
        </div>
      </div>

      <button className="lp-btn lp-btn--danger" style={{ marginTop: 28 }} onClick={logout}>
        Log out
      </button>

      <p style={{ fontSize: 12, color: "var(--muted)", textAlign: "center", marginTop: 24 }}>
        Scrbb provides educational content only. It is not legal or financial advice.
      </p>

      {editing && (
        <div className="lp-center" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 50 }} onClick={() => setEditing(false)}>
          <div className="lp-card" style={{ background: "#fff", maxWidth: 360, width: "100%" }} onClick={(e) => e.stopPropagation()}>
            <p style={{ fontWeight: 800, fontSize: 18, color: "var(--ink)" }}>Edit name</p>
            <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>This is the name printed on your certificates.</p>
            <input className="lp-input" style={{ marginTop: 14 }} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              <button className="lp-btn lp-btn--ghost" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button className="lp-btn" disabled={saving} onClick={saveName}>
                {saving ? "Saving" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="lp-stat">
      <p className="lp-stat__value">{value}</p>
      <p style={{ fontSize: 13, color: "var(--muted)" }}>{label}</p>
    </div>
  );
}
