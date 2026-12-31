import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    // Next prerenders every page once at build time to generate its initial
    // HTML, which runs this in Node rather than a browser. If the env vars
    // are briefly unavailable in that specific pass (e.g. a deploy platform
    // misconfiguration), fall back to a harmless placeholder instead of
    // crashing the entire build — real usage only ever happens client-side
    // inside effects/handlers, never during that render pass. A real user
    // missing these vars in an actual browser still gets a clear error.
    if (typeof window === "undefined") {
      return createBrowserClient("https://placeholder.supabase.co", "placeholder-key");
    }
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  return createBrowserClient(url, key);
}
