import { createClient } from "jsr:@supabase/supabase-js@2.47.10";
import { corsPreflight, withCors } from "../_shared/cors.ts";

const FAPSHI_MODE = Deno.env.get("FAPSHI_MODE") ?? "sandbox";
const FAPSHI_BASE_URL =
  FAPSHI_MODE === "live" ? "https://live.fapshi.com" : "https://sandbox.fapshi.com";
const FAPSHI_API_USER = Deno.env.get("FAPSHI_API_USER")!;
const FAPSHI_API_KEY = Deno.env.get("FAPSHI_API_KEY")!;

// Sandbox test numbers from Fapshi's docs. One guaranteed success number per network.
const SANDBOX_SUCCESS: Record<string, string> = {
  "mobile money": "670000000",
  "orange money": "690000000",
};
const SANDBOX_FAILURE: Record<string, string> = {
  "mobile money": "670000001",
  "orange money": "690000001",
};

Deno.serve(async (req) => {
  const preflight = corsPreflight(req);
  if (preflight) return preflight;

  if (req.method !== "POST") {
    return withCors(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return withCors(JSON.stringify({ error: "Missing authorization" }), { status: 401 });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Verify the caller's session using their own token
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } }
  );
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) {
    return withCors(JSON.stringify({ error: "Invalid session" }), { status: 401 });
  }
  const user = userData.user;

  let body: { plan?: string; phone?: string; medium?: string; forceFail?: boolean };
  try {
    body = await req.json();
  } catch {
    return withCors(JSON.stringify({ error: "Invalid body" }), { status: 400 });
  }

  const { plan, phone, medium, forceFail } = body;
  if (!plan || !phone || !medium) {
    return withCors(JSON.stringify({ error: "Missing plan, phone, or medium" }), { status: 400 });
  }
  if (medium !== "mobile money" && medium !== "orange money") {
    return withCors(JSON.stringify({ error: "Invalid medium" }), { status: 400 });
  }

  // Look up the real price from the database, never trust a price from the client
  const { data: priceRow, error: priceError } = await supabase
    .from("plan_prices")
    .select("amount, days")
    .eq("plan", plan)
    .single();

  if (priceError || !priceRow) {
    return withCors(JSON.stringify({ error: "Unknown plan" }), { status: 400 });
  }

  // Decide which number actually gets charged
  let phoneToCharge = phone;
  if (FAPSHI_MODE !== "live") {
    phoneToCharge = forceFail ? SANDBOX_FAILURE[medium] : SANDBOX_SUCCESS[medium];
  }

  const externalId = crypto.randomUUID();

  // Record the attempt as pending before calling Fapshi, so we never lose track of it
  const { data: paymentRow, error: insertError } = await supabase
    .from("payments")
    .insert({
      user_id: user.id,
      plan,
      amount: priceRow.amount,
      provider: medium === "mobile money" ? "mtn" : "orange",
      medium,
      phone, // the real number the user typed, always stored as-is
      status: "pending",
    })
    .select("id")
    .single();

  if (insertError || !paymentRow) {
    return withCors(JSON.stringify({ error: "Could not start payment" }), { status: 500 });
  }

  // Call Fapshi
  const fapshiRes = await fetch(`${FAPSHI_BASE_URL}/direct-pay`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apiuser: FAPSHI_API_USER,
      apikey: FAPSHI_API_KEY,
    },
    body: JSON.stringify({
      amount: priceRow.amount,
      phone: phoneToCharge,
      medium,
      userId: user.id,
      externalId,
      message: `Scrbb ${plan} plan`,
    }),
  });

  const fapshiData = await fapshiRes.json();

  if (!fapshiRes.ok) {
    await supabase.from("payments").update({ status: "failed" }).eq("id", paymentRow.id);

    return withCors(
      JSON.stringify({ error: fapshiData.message ?? "Payment could not be started" }),
      { status: 400 }
    );
  }

  // Save the transaction ID so the webhook can find this row later
  await supabase
    .from("payments")
    .update({ trans_id: fapshiData.transId, provider_reference: externalId })
    .eq("id", paymentRow.id);

  return withCors(JSON.stringify({ paymentId: paymentRow.id, transId: fapshiData.transId }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});
