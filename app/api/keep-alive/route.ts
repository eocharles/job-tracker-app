import { createClient } from "@supabase/supabase-js";

/**
 * Called on a schedule by Vercel (see vercel.json) so a free Supabase project
 * keeps seeing database activity and is less likely to be paused.
 *
 * It runs signed out, so Row Level Security hides every row, and it never
 * returns data. That makes it safe to leave public.
 */
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return Response.json({ ok: false }, { status: 503 });
  }

  const supabase = createClient(url, anonKey, { auth: { persistSession: false } });
  const { error } = await supabase.from("applications").select("id").limit(1);
  if (error) {
    // Details go to the Vercel logs only.
    console.error("Keep-alive query failed:", error.message);
    return Response.json({ ok: false }, { status: 503 });
  }
  return Response.json({ ok: true });
}
