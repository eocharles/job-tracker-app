import Link from "next/link";
import Brand from "@/components/Brand";
import { isSignedIn } from "@/lib/supabase/server";
import { STATUS_BADGE, type Status } from "@/lib/types";

/** Made-up stops for the hero illustration. */
const STOPS: { status: Status; role: string; note: string; offset: string }[] = [
  { status: "Applied", role: "Product Designer", note: "Follow up on Monday", offset: "mr-auto" },
  { status: "Screening", role: "Data Analyst", note: "Phone call at 2:00", offset: "ml-auto" },
  { status: "Interviewing", role: "Frontend Developer", note: "Bring portfolio", offset: "mr-auto" },
  { status: "Offer", role: "UX Engineer", note: "Reply by Friday", offset: "ml-auto" },
];

const FEATURES = [
  {
    title: "See the whole pipeline",
    text: "Drag an application from Applied to Interviewing to Offer, or switch to a list when you want the details.",
  },
  {
    title: "Know what's next",
    text: "Give each application a next step and a date. Anything due rises to the top of your dashboard.",
  },
  {
    title: "Find it fast",
    text: "Search by company, role or location, filter by stage, and export everything to a spreadsheet.",
  },
];

export default async function Home() {
  const signedIn = await isSignedIn();

  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-pine-900 text-white">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <Brand />
          <Link href={signedIn ? "/dashboard" : "/login"} className="btn text-pine-100 hover:bg-pine-800 hover:text-white">
            {signedIn ? "Dashboard" : "Log in"}
          </Link>
        </header>

        <section className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 pt-10 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-16 lg:pb-28">
          <div>
            <h1 className="font-display text-5xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl">
              Don&apos;t lose the trail on your job search
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-pine-100">
              Keep every application in one place: where it stands, what happens next, and
              when to follow up.
            </p>
            <Link href={signedIn ? "/dashboard" : "/signup"} className="btn btn-accent mt-8 px-6 py-3 text-base">
              {signedIn ? "Go to your dashboard" : "Create a free account"}
            </Link>
          </div>

          <div className="relative" aria-hidden="true">
            <svg viewBox="0 0 400 400" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              <path
                d="M110 30C330 60 330 110 290 150S70 200 110 250s220 50 190 120"
                fill="none"
                className="stroke-blaze"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="1 13"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="relative space-y-7">
              {STOPS.map((stop) => (
                <div key={stop.status} className={`w-60 rounded-xl bg-white p-4 text-ink shadow-lg ${stop.offset}`}>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${STATUS_BADGE[stop.status]}`}>
                    {stop.status}
                  </span>
                  <p className="mt-2.5 font-display text-lg leading-tight font-semibold">{stop.role}</p>
                  <p className="text-sm text-muted">{stop.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid gap-10 md:grid-cols-3">
          {FEATURES.map((f) => (
            <section key={f.title} className="border-t-[3px] border-dotted border-pine-300 pt-5">
              <h2 className="font-display text-2xl font-semibold tracking-tight">{f.title}</h2>
              <p className="mt-2 leading-relaxed text-muted">{f.text}</p>
            </section>
          ))}
        </div>
      </main>

      <footer className="border-t border-line py-6 text-center text-sm text-muted">
        Your applications are private. Only you can see them.
      </footer>
    </div>
  );
}
