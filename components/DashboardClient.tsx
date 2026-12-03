"use client";

import {
  startTransition,
  useMemo,
  useOptimistic,
  useState,
  useSyncExternalStore,
} from "react";
import { formatDate, isFollowUpDue, isOpen, type Application, type Status } from "@/lib/types";
import { exportCsv } from "@/lib/csv";
import { deleteApplication, setStatus } from "@/app/dashboard/actions";
import ApplicationForm from "@/components/ApplicationForm";
import { BoardColumn, ListView, type Handlers } from "@/components/ApplicationViews";

const TRAIL: Status[] = ["Saved", "Applied", "Screening", "Interviewing", "Offer"];
const CLOSED: Status[] = ["Rejected", "Withdrawn"];

type SortKey = "newest" | "oldest" | "company";
type View = "board" | "list";

function localToday(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const noSubscription = () => () => {};

/** The visitor's date. Null during server render, where the timezone is unknown. */
function useToday(): string | null {
  return useSyncExternalStore(noSubscription, localToday, () => null);
}

export default function DashboardClient({ applications }: { applications: Application[] }) {
  const today = useToday();
  const [apps, moveOptimistically] = useOptimistic(
    applications,
    (current, change: { id: string; status: Status }) =>
      current.map((a) => (a.id === change.id ? { ...a, status: change.status } : a)),
  );
  const [view, setView] = useState<View>("board");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | Status>("All");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [form, setForm] = useState<{ application?: Application } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const count = (...statuses: Status[]) => apps.filter((a) => statuses.includes(a.status)).length;
  // Response rate: of everything submitted (not Saved or Withdrawn), how many moved past Applied.
  const submitted = count("Applied", "Screening", "Interviewing", "Offer", "Rejected");
  const responded = count("Screening", "Interviewing", "Offer");
  const followUps = apps.filter((a) => isFollowUpDue(a, today)).length;
  const upNext = apps
    .filter((a) => a.next_step_date && isOpen(a))
    .sort((a, b) => a.next_step_date!.localeCompare(b.next_step_date!))
    .slice(0, 3);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const dateKey = (a: Application) => a.date_applied ?? a.created_at.slice(0, 10);
    return apps
      .filter(
        (a) =>
          (statusFilter === "All" || a.status === statusFilter) &&
          `${a.company} ${a.role_title} ${a.location ?? ""}`.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        if (sortKey === "company") return a.company.localeCompare(b.company);
        const newestFirst = dateKey(b).localeCompare(dateKey(a));
        return sortKey === "newest" ? newestFirst : -newestFirst;
      });
  }, [apps, search, statusFilter, sortKey]);

  function handleStatus(id: string, status: Status) {
    const current = apps.find((a) => a.id === id);
    if (!current || current.status === status) return;
    setError(null);
    startTransition(async () => {
      moveOptimistically({ id, status });
      try {
        const result = await setStatus(id, status);
        if (result.error) setError(`Could not move ${current.company}: ${result.error}`);
      } catch {
        setError(`Could not move ${current.company}. Check your connection and try again.`);
      }
    });
  }

  async function handleDelete(app: Application) {
    if (!window.confirm(`Delete ${app.company} — ${app.role_title}? This cannot be undone.`)) return;
    setError(null);
    try {
      const result = await deleteApplication(app.id);
      if (result.error) setError(`Could not delete ${app.company}: ${result.error}`);
    } catch {
      setError(`Could not delete ${app.company}. Check your connection and try again.`);
    }
  }

  const handlers: Handlers = {
    today,
    onEdit: (application) => setForm({ application }),
    onDelete: handleDelete,
    onStatus: handleStatus,
  };

  const toggleFilter = (s: Status) => setStatusFilter((current) => (current === s ? "All" : s));
  const isShown = (s: Status) => statusFilter === "All" || s === statusFilter;
  const trailShown = TRAIL.filter(isShown);
  const closedShown = CLOSED.filter(isShown);
  const byStatus = (s: Status) => filtered.filter((a) => a.status === s);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Your applications</h1>
          {apps.length > 0 && (
            <p className="mt-1.5 text-muted">
              {apps.length} tracked
              {submitted > 0 && `, ${Math.round((responded / submitted) * 100)}% response rate`}
              {followUps > 0 && (
                <span className="font-semibold text-ink">
                  , {followUps} follow-up{followUps === 1 ? "" : "s"} due
                </span>
              )}
            </p>
          )}
        </div>
        <button type="button" onClick={() => setForm({})} className="btn btn-accent">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add application
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      {apps.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-pine-900 px-6 py-16 text-center text-white">
          <h2 className="font-display text-3xl font-bold">Your trail starts here</h2>
          <p className="mx-auto mt-3 max-w-sm text-pine-200">
            Add your first application. A company and a role are all you need to start.
          </p>
          <button type="button" onClick={() => setForm({})} className="btn btn-accent mt-6">
            Add your first application
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_22rem]">
            {/* The pipeline drawn as a trail; each waypoint filters the applications below. */}
            <section aria-label="Filter by stage" className="flex flex-col justify-between rounded-2xl bg-pine-900 p-4 text-white sm:p-6">
              <div className="relative grid grid-cols-5">
                <div aria-hidden="true" className="absolute top-7 right-[10%] left-[10%] border-t-[3px] border-dotted border-pine-300/70 sm:top-9" />
                {TRAIL.map((s) => {
                  const n = count(s);
                  const selected = statusFilter === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={selected}
                      aria-label={`${s}: ${n}`}
                      onClick={() => toggleFilter(s)}
                      className="group relative flex min-w-0 flex-col items-center gap-2 focus-visible:outline-blaze"
                    >
                      <span
                        className={`flex h-14 w-14 items-center justify-center rounded-full border-4 border-pine-900 font-display text-xl sm:h-18 sm:w-18 sm:text-2xl font-bold transition-colors ${
                          selected
                            ? "bg-blaze text-pine-950"
                            : n > 0
                              ? "bg-white text-pine-900 group-hover:bg-blaze-light"
                              : "bg-pine-800 text-pine-200 group-hover:bg-pine-700"
                        }`}
                      >
                        {n}
                      </span>
                      <span className={`text-[0.6875rem] sm:text-sm ${selected ? "font-semibold text-blaze" : "text-pine-100"}`}>
                        {s}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
                {CLOSED.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={statusFilter === s}
                    onClick={() => toggleFilter(s)}
                    className={`rounded-full px-3 py-1 focus-visible:outline-blaze ${statusFilter === s ? "bg-blaze font-semibold text-pine-950" : "bg-pine-800 text-pine-100 hover:bg-pine-700"}`}
                  >
                    {s} {count(s)}
                  </button>
                ))}
                {statusFilter !== "All" && (
                  <button type="button" onClick={() => setStatusFilter("All")} className="ml-auto text-pine-100 underline underline-offset-2 hover:text-white focus-visible:outline-blaze">
                    Show all
                  </button>
                )}
              </div>
            </section>

            <section aria-labelledby="up-next" className="rounded-2xl border border-line bg-white p-4 sm:p-5">
              <h2 id="up-next" className="font-display text-lg font-semibold">Up next</h2>
              {upNext.length === 0 ? (
                <p className="mt-2 text-sm text-muted">
                  Nothing scheduled. Edit an application and give it a next step date to see it here.
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-line">
                  {upNext.map((app) => (
                    <li key={app.id}>
                      <button type="button" onClick={() => handlers.onEdit(app)} className="flex w-full items-center gap-3 py-2 text-left hover:text-pine-700">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{app.next_step ?? "Next step"}</span>
                          <span className="block truncate text-xs text-muted">{app.company}</span>
                        </span>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium text-ink ${isFollowUpDue(app, today) ? "bg-blaze" : "bg-pine-100"}`}>
                          {app.next_step_date === today
                            ? "Today"
                            : `${isFollowUpDue(app, today) ? "Overdue, " : ""}${formatDate(app.next_step_date!).split(",")[0]}`}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role or location"
              aria-label="Search applications"
              className="field min-w-52 flex-1"
            />
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)} aria-label="Sort applications" className="field w-auto!">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="company">Company A–Z</option>
            </select>
            <div role="group" aria-label="View" className="flex rounded-lg border border-line bg-white p-0.5">
              {(["board", "list"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={`rounded-md px-3 py-1.5 text-sm font-semibold capitalize ${view === v ? "bg-pine-800 text-white" : "text-muted hover:text-ink"}`}
                >
                  {v}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => exportCsv(filtered)} disabled={filtered.length === 0} className="btn btn-quiet">
              Export CSV
            </button>
          </div>

          <div className="mt-4">
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-pine-300 px-6 py-12 text-center">
                <p className="text-muted">No applications match that search or filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("All");
                  }}
                  className="btn btn-quiet mt-4"
                >
                  Clear search and filter
                </button>
              </div>
            ) : view === "list" ? (
              <ListView apps={filtered} {...handlers} />
            ) : (
              <div className="space-y-3">
                {trailShown.length > 0 && (
                  <div className={`grid items-start gap-3 ${trailShown.length > 1 ? "sm:grid-cols-2 lg:grid-cols-5" : ""}`}>
                    {trailShown.map((s) => (
                      <BoardColumn key={s} status={s} apps={byStatus(s)} wide={trailShown.length === 1} {...handlers} />
                    ))}
                  </div>
                )}
                {closedShown.length > 0 && (
                  <div className={`grid items-start gap-3 ${closedShown.length > 1 ? "sm:grid-cols-2" : ""}`}>
                    {closedShown.map((s) => (
                      <BoardColumn key={s} status={s} apps={byStatus(s)} wide {...handlers} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          <p className="mt-4 text-sm text-muted" aria-live="polite">
            Showing {filtered.length} of {apps.length} application{apps.length === 1 ? "" : "s"}.
          </p>
        </>
      )}

      {form && (
        <ApplicationForm
          key={form.application?.id ?? "new"}
          application={form.application}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
}
