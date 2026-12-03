import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Handles the links Supabase emails for sign-up confirmation and password resets. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // Only same-site paths: "@evil.com" would otherwise turn our origin into a username.
  const requested = searchParams.get("next");
  const next = requested?.startsWith("/") ? requested : "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // supabase-js returns redirectType but leaves it out of its types.
      if ("redirectType" in data && data.redirectType === "recovery") {
        return NextResponse.redirect(`${origin}/reset-password`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}/login?error=link_failed`);
}
