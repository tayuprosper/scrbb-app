"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createClient();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Your password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setDone(true);
    setTimeout(() => {
      router.push("/learn");
      router.refresh();
    }, 1500);
  }

  return (
    <div className="sb-page lp-auth">
      <div className="lp-auth__card" style={{ textAlign: done ? "center" : "left" }}>
        <div className="lp-auth__logo" style={done ? { margin: "0 auto 18px" } : undefined}>
          S
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "var(--ink)" }}>
          {done ? "Password updated" : "Choose a new password"}
        </h1>

        {done ? (
          <p className="lp-hint">Taking you to your dashboard...</p>
        ) : (
          <form onSubmit={submit} style={{ marginTop: 20 }}>
            <div className="lp-field">
              <label className="lp-label" htmlFor="password">
                New password
              </label>
              <input
                id="password"
                type="password"
                className="lp-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            {error && <p className="lp-error">{error}</p>}
            <button type="submit" className="lp-btn" disabled={busy} style={{ marginTop: 8 }}>
              {busy ? "Saving..." : "Save password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
