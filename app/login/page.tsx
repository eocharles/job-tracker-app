import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { isSignedIn } from "@/lib/supabase/server";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  // redirect() works by throwing, so it must stay outside any try/catch.
  if (await isSignedIn()) redirect("/dashboard");
  const { error } = await searchParams;
  return (
    <AuthForm
      mode="login"
      initialError={
        error === "link_failed"
          ? "That email link didn't work. It may have expired or been opened in a different browser. If you just signed up, try logging in. If you were resetting your password, request a new link below."
          : undefined
      }
    />
  );
}
