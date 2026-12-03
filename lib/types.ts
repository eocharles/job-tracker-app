export const STATUSES = [
  "Saved",
  "Applied",
  "Screening",
  "Interviewing",
  "Offer",
  "Rejected",
  "Withdrawn",
] as const;

export type Status = (typeof STATUSES)[number];

export const WORK_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Co-op"] as const;

/** Solid dot per stage; always shown next to the stage name. */
export const STATUS_DOT: Record<Status, string> = {
  Saved: "bg-zinc-400",
  Applied: "bg-sky-500",
  Screening: "bg-violet-500",
  Interviewing: "bg-amber-500",
  Offer: "bg-emerald-500",
  Rejected: "bg-red-500",
  Withdrawn: "bg-stone-400",
};

/** Badge colors per pipeline stage. Full literal class names so Tailwind v4 picks them up. */
export const STATUS_BADGE: Record<Status, string> = {
  Saved: "bg-zinc-100 text-zinc-700 ring-zinc-200",
  Applied: "bg-sky-100 text-sky-800 ring-sky-200",
  Screening: "bg-violet-100 text-violet-800 ring-violet-200",
  Interviewing: "bg-amber-100 text-amber-800 ring-amber-200",
  Offer: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  Rejected: "bg-red-100 text-red-800 ring-red-200",
  Withdrawn: "bg-stone-100 text-stone-600 ring-stone-200",
};

export interface Application {
  id: string;
  user_id: string;
  company: string;
  role_title: string;
  location: string | null;
  work_type: string | null;
  salary_text: string | null;
  source: string | null;
  listing_url: string | null;
  date_applied: string | null;
  status: Status;
  contact_name: string | null;
  next_step: string | null;
  next_step_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

/** Offers, rejections and withdrawals no longer need chasing. */
export function isOpen(app: Application): boolean {
  return app.status !== "Offer" && app.status !== "Rejected" && app.status !== "Withdrawn";
}

/**
 * True when a follow-up is due: a next-step date of today or earlier, on an open application.
 * `today` is the visitor's local date as YYYY-MM-DD, or null while it is not known (server render).
 */
export function isFollowUpDue(app: Application, today: string | null): boolean {
  return Boolean(today && app.next_step_date && isOpen(app) && app.next_step_date <= today);
}

/** "2026-12-03" -> "Dec 3, 2026", without letting the timezone shift the day. */
export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Only http(s) links are safe to render as a clickable listing. */
export function isWebUrl(url: string): boolean {
  return /^https?:\/\//i.test(url) && URL.canParse(url);
}
