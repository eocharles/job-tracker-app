"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/AuthCard";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordForm({ email }: { email: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmation) {
      setError("The two passwords don't match.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const { auth } = createClient();
      const { error } = await auth.updateUser({ password });
      if (error) throw error;
      // Anyone still signed in elsewhere with the old password is signed out.
      await auth.signOut({ scope: "others" });
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Choose a new password" intro={`For ${email}`} error={error}>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {/* Lets password managers save the new password against the right account. */}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <label className="block text-sm font-medium">
          New password
          <input type="password" required minLength={6} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field mt-1" />
          <span className="mt-1 block text-xs font-normal text-muted">At least 6 characters</span>
        </label>
        <label className="block text-sm font-medium">
          New password again
          <input type="password" required minLength={6} autoComplete="new-password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} className="field mt-1" />
        </label>
        <button type="submit" disabled={busy} className="btn btn-accent w-full py-2.5">
          {busy ? "Please wait…" : "Save new password"}
        </button>
      </form>
    </AuthCard>
  );
}
