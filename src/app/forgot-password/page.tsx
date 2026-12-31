"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo:
        typeof window !== "undefined" ? `${window.location.origin}/reset-password` : undefined,
    });
    setBusy(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }
    setSent(true);
  }

  return (
    <div className="sb-page lp-auth">
      <div className="lp-auth__card" style={{ textAlign: sent ? "center" : "left" }}>
        <div className="lp-auth__logo" style={sent ? { margin: "0 auto 18px" } : undefined}>
          S
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "var(--ink)" }}>
          {sent ? "Check your email" : "Reset your password"}
        </h1>

        {sent ? (
          <p className="lp-hint">We sent a password reset link to {email}.</p>
        ) : (
          <>
            <p className="lp-hint" style={{ textAlign: "left", marginTop: 4, marginBottom: 20 }}>
              Enter your email and we&apos;ll send you a link to reset your password.
            </p>
            <form onSubmit={submit}>
              <div className="lp-field">
                <label className="lp-label" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  className="lp-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              {error && <p className="lp-error">{error}</p>}
              <button type="submit" className="lp-btn" disabled={busy} style={{ marginTop: 8 }}>
                {busy ? "Sending..." : "Send reset link"}
              </button>
            </form>
          </>
        )}

        <p className="lp-hint">
          <Link href="/login" style={{ color: "var(--primary)", fontWeight: 800 }}>
            Back to log in
          </Link>
        </p>
      </div>
    </div>
  );
}
