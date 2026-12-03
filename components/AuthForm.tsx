"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Brand from "@/components/Brand";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function AuthForm({
  mode,
  initialError,
}: {
  mode: "login" | "signup";
  initialError?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!isSupabaseConfigured) {
      setError("Supabase is not configured yet. Set the values in .env.local first — see the README.");
      return;
    }
    setBusy(true);
    const supabase = createClient();
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          // Send the confirmation link to the route that signs the user in, not the Site URL root.
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) throw error;
        if (data.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setNotice("Account created. Check your email for a confirmation link to finish signing up.");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-pine-900">
      <header className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
        <Brand />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pt-4 pb-20">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8">
          <h1 className="font-display text-3xl font-bold tracking-tight">
            {isLogin ? "Welcome back" : "Start your trail"}
          </h1>
          <p className="mt-2 text-muted">
            {isLogin ? "Log in to pick up where you left off." : "Free, and only you can see your applications."}
          </p>

          {!isSupabaseConfigured && (
            <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Supabase is not configured yet. Copy <code>.env.example</code> to{" "}
              <code>.env.local</code> and fill in your project URL and anon key.
            </p>
          )}
          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}
          {notice && (
            <p role="status" className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium">
              Email
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field mt-1" />
            </label>
            <label className="block text-sm font-medium">
              Password
              <input
                type="password"
                required
                minLength={6}
                autoComplete={isLogin ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field mt-1"
              />
              {!isLogin && <span className="mt-1 block text-xs font-normal text-muted">At least 6 characters</span>}
            </label>
            <button type="submit" disabled={busy} className="btn btn-accent w-full py-2.5">
              {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-sm text-muted">
            {isLogin ? "No account yet? " : "Already have an account? "}
            <Link href={isLogin ? "/signup" : "/login"} className="font-semibold text-pine-700 underline underline-offset-2 hover:text-pine-900">
              {isLogin ? "Create one" : "Log in"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
