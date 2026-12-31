import { createClient } from "jsr:@supabase/supabase-js@2.47.10";
import { corsPreflight, withCors } from "../_shared/cors.ts";

const WEBHOOK_SECRET = Deno.env.get("FAPSHI_WEBHOOK_SECRET")!;

Deno.serve(async (req) => {
  // Fapshi calls this server-to-server, not from a browser, but handling
  // OPTIONS defensively costs nothing and keeps both functions consistent.
  const preflight = corsPreflight(req);
  if (preflight) return preflight;

  if (req.method !== "POST") {
    return withCors("Method not allowed", { status: 405 });
  }

  const providedSecret = req.headers.get("x-wh-secret");
  if (providedSecret !== WEBHOOK_SECRET) {
    return withCors("Unauthorized", { status: 401 });
  }

  let body: {
    transId?: string;
    status?: string;
    amount?: number;
    userId?: string;
    externalId?: string;
  };

  try {
    body = await req.json();
  } catch {
    return withCors("Invalid body", { status: 400 });
  }

  const { transId, status } = body;
  if (!transId || !status) {
    return withCors("Missing fields", { status: 400 });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Find the payment this webhook is about
  const { data: payment, error: findError } = await supabase
    .from("payments")
    .select("id, user_id, plan, status")
    .eq("trans_id", transId)
    .single();

  if (findError || !payment) {
    // We got a webhook for a transaction we don't recognise. Acknowledge it
    // anyway so Fapshi does not retry forever, but do nothing with it.
    return withCors(JSON.stringify({ received: true }), { status: 200 });
  }

  // Already handled (webhook arrived twice, or we polled and updated it already)
  if (payment.status === "success" || payment.status === "failed") {
    return withCors(JSON.stringify({ received: true }), { status: 200 });
  }

  if (status === "SUCCESSFUL") {
    await supabase.from("payments").update({ status: "success" }).eq("id", payment.id);

    const { data: priceRow } = await supabase
      .from("plan_prices")
      .select("days")
      .eq("plan", payment.plan)
      .single();

    if (priceRow) {
      await supabase.rpc("activate_subscription", {
        p_user_id: payment.user_id,
        p_plan: payment.plan,
        p_days: priceRow.days,
      });
    }
  } else if (status === "FAILED" || status === "EXPIRED") {
    await supabase.from("payments").update({ status: "failed" }).eq("id", payment.id);
  }
  // PENDING and CREATED need no action, they are not final states

  return withCors(JSON.stringify({ received: true }), { status: 200 });
});
