import { createClient } from "@supabase/supabase-js";

// Public, read-only lookup from a marketing slug (courseSeo.ts) to the real
// module row in Supabase, so course pages can link into the live /learn
// experience instead of "download the app". Safe to call with no session:
// RLS already governs what an anonymous visitor can read.
function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function findModuleBySlug(slug: string): Promise<{ id: string } | null> {
  const client = getClient();
  if (!client) return null;
  try {
    const { data } = await client.from("modules").select("id").eq("slug", slug).maybeSingle();
    return data;
  } catch {
    // Content not live yet, or the lookup failed — pages fall back to the
    // static "download the app" CTA rather than erroring the whole page.
    return null;
  }
}
