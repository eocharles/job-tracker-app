import { redirect } from "next/navigation";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import { createClient } from "@/lib/supabase/server";

/** Reached from the emailed reset link, which signs the user in through /auth/callback. */
export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/forgot-password?error=link_expired");
  return <ResetPasswordForm email={data.user.email ?? ""} />;
}
