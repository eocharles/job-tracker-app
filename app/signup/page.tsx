import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { isSignedIn } from "@/lib/supabase/server";

export default async function SignupPage() {
  if (await isSignedIn()) redirect("/dashboard");
  return <AuthForm mode="signup" />;
}
