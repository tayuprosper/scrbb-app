"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import GoogleButton from "@/components/learn/GoogleButton";

function friendlyError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("already registered") || m.includes("already been registered"))
    return "This email already has an account. Try logging in instead.";
  if (m.includes("password") && m.includes("6")) return "Your password must be at least 6 characters.";
  if (m.includes("valid email") || m.includes("invalid email")) return "Please enter a valid email address.";
  if (m.includes("network") || m.includes("fetch")) return "No connection. Check your internet and try again.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Please wait a minute and try again.";
  return message;
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="sb-page lp-auth" />}>
      <SignupForm />
    </Suspense>
  );
}

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/learn";
  const supabase = createClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    const cleanName = fullName.trim();

    if (!cleanEmail || !password || !cleanName) {
      setError("Please fill in all fields.");
      return;
    }
    if (cleanName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (password.length < 6) {
      setError("Your password must be at least 6 characters.");
      return;
    }

    setBusy(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: { data: { full_name: cleanName } },
    });
    setBusy(false);

    if (signUpError) {
      setError(friendlyError(signUpError.message));
      return;
    }
    if (!data.session) {
      setCheckEmail(true);
      return;
    }
    router.push(next);
    router.refresh();
  }

  if (checkEmail) {
    return (
      <div className="sb-page lp-auth">
        <div className="lp-auth__card" style={{ textAlign: "center" }}>
          <div className="lp-auth__logo" style={{ margin: "0 auto 18px" }}>
            S
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>Check your email</h1>
          <p className="lp-hint">
            We sent a confirmation link to {email}. Open it, then come back and log in.
          </p>
          <Link href="/login" className="lp-btn" style={{ marginTop: 18 }}>
            Go to log in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="sb-page lp-auth">
      <div className="lp-auth__card">
        <div className="lp-auth__logo">S</div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "var(--ink)" }}>Create your account</h1>
        <p className="lp-hint" style={{ textAlign: "left", marginTop: 4, marginBottom: 20 }}>
          It takes less than a minute.
        </p>

        <form onSubmit={submit}>
          <div className="lp-field">
            <label className="lp-label" htmlFor="fullName">
              Full name
            </label>
            <input
              id="fullName"
              className="lp-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
            />
          </div>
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
              autoComplete="new-password"
            />
          </div>

          {error && <p className="lp-error">{error}</p>}

          <button type="submit" className="lp-btn" disabled={busy} style={{ marginTop: 8 }}>
            {busy ? "Please wait..." : "Create account"}
          </button>
        </form>

        <div className="lp-divider">or</div>
        <GoogleButton next={next} />

        <p className="lp-hint">
          Already have an account?{" "}
          <Link href={`/login?next=${encodeURIComponent(next)}`} style={{ color: "var(--primary)", fontWeight: 800 }}>
            Log in
          </Link>
        </p>
        <p className="lp-hint">Scrbb provides educational content only. It is not legal or financial advice.</p>
      </div>
    </div>
  );
}
