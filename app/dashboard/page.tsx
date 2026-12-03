import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Brand from "@/components/Brand";
import DashboardClient from "@/components/DashboardClient";
import LogoutButton from "@/components/LogoutButton";
import type { Application } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login");

  const { data: rows, error: listError } = await supabase
    .from("applications")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <>
      <header className="bg-pine-900">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Brand href="/dashboard" />
          <div className="flex min-w-0 items-center gap-2">
            <span className="hidden truncate text-sm text-pine-200 sm:block">{data.user.email}</span>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        {listError ? (
          <>
            <h1 className="font-display text-3xl font-bold">Your applications</h1>
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              Could not load your applications: {listError.message}. If you have not run{" "}
              <code>supabase/schema.sql</code> yet, do that first (see the README).
            </p>
          </>
        ) : (
          <DashboardClient applications={(rows ?? []) as Application[]} />
        )}
      </main>
    </>
  );
}
