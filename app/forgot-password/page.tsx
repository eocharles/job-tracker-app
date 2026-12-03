import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { error } = await searchParams;
  return (
    <ForgotPasswordForm
      initialError={
        error === "link_expired" ? "That reset link is no longer valid. Request a new one below." : undefined
      }
    />
  );
}
