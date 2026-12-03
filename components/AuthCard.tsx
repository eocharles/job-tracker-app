import Brand from "@/components/Brand";

/** The page frame shared by log in, sign up, forgot password and reset password. */
export default function AuthCard({
  title,
  intro,
  error,
  notice,
  children,
}: {
  title: string;
  intro: string;
  error?: string | null;
  notice?: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-pine-900">
      <header className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
        <Brand />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pt-4 pb-20">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8">
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted">{intro}</p>
          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}
          {notice && (
            <p role="status" className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
