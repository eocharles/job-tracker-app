"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/AuthCard";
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
    <AuthCard
      title={isLogin ? "Welcome back" : "Start your trail"}
      intro={isLogin ? "Log in to pick up where you left off." : "Free, and only you can see your applications."}
      error={error}
      notice={notice}
    >
      {!isSupabaseConfigured && (
        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Supabase is not configured yet. Copy <code>.env.example</code> to{" "}
          <code>.env.local</code> and fill in your project URL and anon key.
        </p>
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

      {isLogin && (
        <p className="mt-4 text-sm">
          <Link href="/forgot-password" className="font-semibold text-pine-700 underline underline-offset-2 hover:text-pine-900">
            Forgot your password?
          </Link>
        </p>
      )}

      <p className="mt-6 text-sm text-muted">
        {isLogin ? "No account yet? " : "Already have an account? "}
        <Link href={isLogin ? "/signup" : "/login"} className="font-semibold text-pine-700 underline underline-offset-2 hover:text-pine-900">
          {isLogin ? "Create one" : "Log in"}
        </Link>
      </p>
    </AuthCard>
  );
}
