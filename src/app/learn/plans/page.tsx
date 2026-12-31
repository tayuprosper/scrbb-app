"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Plan = { plan: string; amount: number; days: number; label: string };
type Step = "plans" | "pay" | "pending" | "success" | "failed" | "timeout";
type Medium = "mobile money" | "orange money";

const POLL_MS = 3000;
const TIMEOUT_MS = 2 * 60 * 1000;

export default function PlansPage() {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState<Step>("plans");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selected, setSelected] = useState<Plan | null>(null);
  const [medium, setMedium] = useState<Medium>("mobile money");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    supabase
      .from("plan_prices")
      .select("plan, amount, days, label")
      .then(({ data }) => setPlans(data ?? []));

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function choosePlan(p: Plan) {
    setSelected(p);
    setStep("pay");
  }

  function validPhone(v: string) {
    return /^6\d{8}$/.test(v.trim());
  }

  async function submitPayment() {
    setErrorMsg(null);
    if (!validPhone(phone)) {
      setErrorMsg("Enter a 9-digit number starting with 6, no country code.");
      return;
    }
    if (!selected) return;

    setSubmitting(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/start-payment`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ plan: selected.plan, phone: phone.trim(), medium }),
        }
      );
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error ?? "Please try again.");
        setSubmitting(false);
        return;
      }

      setStep("pending");
      startWatching(data.paymentId);
    } catch {
      setErrorMsg("No connection. Check your internet and try again.");
    }
    setSubmitting(false);
  }

  function startWatching(id: string) {
    pollRef.current = setInterval(async () => {
      const { data } = await supabase.from("payments").select("status").eq("id", id).single();
      if (data?.status === "success") {
        stopWatching();
        setStep("success");
      } else if (data?.status === "failed") {
        stopWatching();
        setStep("failed");
      }
    }, POLL_MS);

    timeoutRef.current = setTimeout(() => {
      stopWatching();
      setStep("timeout");
    }, TIMEOUT_MS);
  }

  function stopWatching() {
    if (pollRef.current) clearInterval(pollRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }

  function retry() {
    setStep("pay");
  }

  function close() {
    router.push("/learn");
  }

  return (
    <div style={{ maxWidth: 480, margin: "0 auto" }}>
      {step === "plans" && (
        <>
          <div className="lp-hero" style={{ textAlign: "center", marginBottom: 20 }}>
            <p style={{ fontSize: 24, fontWeight: 800 }}>Unlock everything</p>
            <p style={{ opacity: 0.85, marginTop: 6 }}>Advanced lessons, real case studies, and certificates.</p>
          </div>

          {plans.map((p) => (
            <button key={p.plan} className="lp-plan-row" onClick={() => choosePlan(p)}>
              <div>
                <p style={{ fontSize: 18, fontWeight: 800, color: "var(--ink)" }}>{p.label}</p>
                <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>
                  {Math.round(p.amount / p.days)} FCFA a day
                </p>
              </div>
              <p style={{ fontSize: 18, fontWeight: 800, color: "var(--primary)" }}>{p.amount.toLocaleString()} FCFA</p>
            </button>
          ))}

          <p style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 20 }}>
            Cancel any time. Your progress and certificates are always yours to keep.
          </p>
        </>
      )}

      {step === "pay" && selected && (
        <div>
          <div className="lp-card">
            <p style={{ fontSize: 13, color: "var(--muted)" }}>{selected.label}</p>
            <p style={{ fontSize: 26, fontWeight: 800, color: "var(--ink)" }}>{selected.amount.toLocaleString()} FCFA</p>
          </div>

          <p className="lp-section-title">Network</p>
          <div className="lp-network-row">
            <button
              className={`lp-network ${medium === "mobile money" ? "lp-network--active" : ""}`}
              onClick={() => setMedium("mobile money")}
            >
              <span className="lp-network__dot" style={{ background: "#FFCC00" }} />
              MTN MoMo
            </button>
            <button
              className={`lp-network ${medium === "orange money" ? "lp-network--active" : ""}`}
              onClick={() => setMedium("orange money")}
            >
              <span className="lp-network__dot" style={{ background: "#FF6600" }} />
              Orange Money
            </button>
          </div>

          <p className="lp-section-title">Phone number</p>
          <div className="lp-phone-wrap">
            <span style={{ color: "var(--muted)" }}>+237</span>
            <input
              placeholder="6XXXXXXXX"
              inputMode="numeric"
              maxLength={9}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
            />
          </div>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>
            You will get a prompt on this number to approve the payment.
          </p>

          {errorMsg && <p className="lp-error">{errorMsg}</p>}

          <button className="lp-btn" style={{ marginTop: 22 }} disabled={submitting} onClick={submitPayment}>
            {submitting ? "Starting..." : `Pay ${selected.amount.toLocaleString()} FCFA`}
          </button>
        </div>
      )}

      {step === "pending" && (
        <div className="lp-center">
          <div style={{ width: 84, height: 84, borderRadius: "50%", background: "var(--primary-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>
            📱
          </div>
          <p style={{ fontSize: 22, fontWeight: 800, color: "var(--ink)" }}>Check your phone</p>
          <p>Approve the payment prompt sent to {phone}. This can take a moment.</p>
          <div className="lp-spinner" />
        </div>
      )}

      {step === "success" && (
        <div className="lp-center">
          <div style={{ width: 84, height: 84, borderRadius: "50%", background: "var(--success-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>
            ✅
          </div>
          <p style={{ fontSize: 22, fontWeight: 800, color: "var(--ink)" }}>You&apos;re on Scrbb Pro</p>
          <p>Advanced lessons are unlocked. Enjoy learning.</p>
          <button className="lp-btn lp-btn--success" style={{ marginTop: 10, maxWidth: 260 }} onClick={close}>
            Start learning
          </button>
        </div>
      )}

      {step === "failed" && (
        <div className="lp-center">
          <div style={{ width: 84, height: 84, borderRadius: "50%", background: "#FDE8E8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>
            ❌
          </div>
          <p style={{ fontSize: 22, fontWeight: 800, color: "var(--ink)" }}>Payment did not go through</p>
          <p>You may have declined the prompt, or it timed out. No money was taken.</p>
          <button className="lp-btn" style={{ marginTop: 10, maxWidth: 260 }} onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {step === "timeout" && (
        <div className="lp-center">
          <div style={{ width: 84, height: 84, borderRadius: "50%", background: "var(--streak-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>
            ⏳
          </div>
          <p style={{ fontSize: 22, fontWeight: 800, color: "var(--ink)" }}>Still waiting</p>
          <p>
            We have not heard back yet. If you approved the payment, your plan will activate automatically. You can
            safely close this page.
          </p>
          <button className="lp-btn lp-btn--ghost" style={{ marginTop: 10, maxWidth: 260 }} onClick={close}>
            Done
          </button>
        </div>
      )}
    </div>
  );
}
