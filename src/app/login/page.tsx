"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import GoogleButton from "@/components/learn/GoogleButton";

function friendlyError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Wrong email or password. Please try again.";
  if (m.includes("network") || m.includes("fetch")) return "No connection. Check your internet and try again.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Please wait a minute and try again.";
  return message;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="sb-page lp-auth" />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/learn";
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (signInError) {
      setError(friendlyError(signInError.message));
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <div className="sb-page lp-auth">
      <div className="lp-auth__card">
        <div className="lp-auth__logo">S</div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "var(--ink)" }}>Welcome back</h1>
        <p className="lp-hint" style={{ textAlign: "left", marginTop: 4, marginBottom: 20 }}>
          Log in to pick up where you stopped.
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
          <div className="lp-field">
            <label className="lp-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="lp-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {error && <p className="lp-error">{error}</p>}

          <button type="submit" className="lp-btn" disabled={busy} style={{ marginTop: 8 }}>
            {busy ? "Please wait..." : "Log in"}
          </button>
        </form>

        <div className="lp-divider">or</div>
        <GoogleButton next={next} />

        <p className="lp-hint">
          <Link href="/forgot-password" style={{ color: "var(--primary)", fontWeight: 800 }}>
            Forgot your password?
          </Link>
        </p>
        <p className="lp-hint">
          New to Scrbb?{" "}
          <Link href={`/signup?next=${encodeURIComponent(next)}`} style={{ color: "var(--primary)", fontWeight: 800 }}>
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
