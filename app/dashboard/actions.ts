"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { STATUSES, isWebUrl, type Status } from "@/lib/types";

/**
 * Expected failures are returned, not thrown: Next.js hides thrown messages in
 * production, so the user would only see a generic error.
 */
export type ActionResult = { error: string | null };

const OPTIONAL_FIELDS = [
  "location",
  "work_type",
  "salary_text",
  "source",
  "listing_url",
  "date_applied",
  "contact_name",
  "next_step",
  "next_step_date",
  "notes",
] as const;

function text(formData: FormData, key: string): string | null {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  return value.trim() || null;
}

function isStatus(value: string | null): value is Status {
  return (STATUSES as readonly (string | null)[]).includes(value);
}

function parseApplication(formData: FormData) {
  const company = text(formData, "company");
  const role_title = text(formData, "role_title");
  const status = text(formData, "status");
  const listingUrl = text(formData, "listing_url");
  if (!company) return { error: "Enter a company." };
  if (!role_title) return { error: "Enter a role title." };
  if (!isStatus(status)) return { error: "Choose a valid status." };
  if (listingUrl && !isWebUrl(listingUrl)) {
    return { error: "The listing link must start with http:// or https://." };
  }
  const optional = Object.fromEntries(OPTIONAL_FIELDS.map((key) => [key, text(formData, key)]));
  return { error: null, values: { company, role_title, status, ...optional } };
}

async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login");
  return { supabase, user: data.user };
}

function finish(error: { message: string } | null): ActionResult {
  if (error) return { error: error.message };
  revalidatePath("/dashboard");
  return { error: null };
}

export async function createApplication(formData: FormData): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  const parsed = parseApplication(formData);
  if (!parsed.values) return { error: parsed.error };
  const { error } = await supabase
    .from("applications")
    .insert({ user_id: user.id, ...parsed.values });
  return finish(error);
}

export async function updateApplication(id: string, formData: FormData): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  const parsed = parseApplication(formData);
  if (!parsed.values) return { error: parsed.error };
  const { error } = await supabase
    .from("applications")
    .update(parsed.values)
    .eq("id", id)
    .eq("user_id", user.id);
  return finish(error);
}

export async function setStatus(id: string, status: string): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  if (!isStatus(status)) return { error: "Choose a valid status." };
  const { error } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", id)
    .eq("user_id", user.id);
  return finish(error);
}

export async function deleteApplication(id: string): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("applications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  return finish(error);
}
