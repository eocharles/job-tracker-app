"use client";

import { useState } from "react";
import {
  STATUSES,
  STATUS_BADGE,
  STATUS_DOT,
  formatDate,
  isFollowUpDue,
  isWebUrl,
  type Application,
  type Status,
} from "@/lib/types";

export interface Handlers {
  today: string | null;
  onEdit: (app: Application) => void;
  onDelete: (app: Application) => void;
  onStatus: (id: string, status: Status) => void;
}

function StatusSelect({ app, onStatus }: { app: Application; onStatus: Handlers["onStatus"] }) {
  return (
    <select
      value={app.status}
      onChange={(e) => onStatus(app.id, e.target.value as Status)}
      aria-label={`Status for ${app.company} ${app.role_title}`}
      className={`rounded-full px-2.5 py-1.5 text-xs font-semibold ring-1 ${STATUS_BADGE[app.status]}`}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  );
}

function RowActions({ app, onEdit, onDelete }: { app: Application } & Pick<Handlers, "onEdit" | "onDelete">) {
  const name = `${app.company} ${app.role_title}`;
  return (
    <div className="flex text-sm font-medium">
      <button type="button" onClick={() => onEdit(app)} aria-label={`Edit ${name}`} className="rounded-md px-2 py-1 text-pine-700 hover:bg-pine-100">
        Edit
      </button>
      <button type="button" onClick={() => onDelete(app)} aria-label={`Delete ${name}`} className="rounded-md px-2 py-1 text-muted hover:bg-red-50 hover:text-red-700">
        Delete
      </button>
    </div>
  );
}

function ListingLink({ url }: { url: string | null }) {
  if (!url || !isWebUrl(url)) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="font-medium text-pine-700 underline underline-offset-2 hover:text-pine-900">
      Listing
    </a>
  );
}

function NextStep({ app, today }: { app: Application; today: string | null }) {
  if (!app.next_step && !app.next_step_date) return null;
  const due = isFollowUpDue(app, today);
  return (
    <div className={`rounded-lg px-2.5 py-2 text-sm ${due ? "bg-blaze/25" : "bg-pine-50"}`}>
      <div className="font-medium">{app.next_step ?? "Next step"}</div>
      {app.next_step_date && (
        <div className="text-xs text-muted">
          {formatDate(app.next_step_date)}
          {due && <span className="font-semibold text-ink"> · Follow-up due</span>}
        </div>
      )}
    </div>
  );
}

function ApplicationCard({ app, draggable = false, ...h }: { app: Application; draggable?: boolean } & Handlers) {
  const details = [app.location, app.work_type, app.salary_text].filter(Boolean).join(" · ");
  return (
    <article
      draggable={draggable}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", app.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      className={`min-w-0 rounded-xl border border-line bg-white p-3.5 transition-shadow hover:shadow-md ${draggable ? "lg:cursor-grab lg:active:cursor-grabbing" : ""}`}
    >
      <h3 className="font-display text-base leading-snug font-semibold break-words">{app.company}</h3>
      <p className="text-sm break-words">{app.role_title}</p>
      {details && <p className="mt-1.5 text-xs text-muted">{details}</p>}
      <div className="mt-1.5 flex flex-wrap gap-x-3 text-xs text-muted">
        {app.date_applied && <span>Applied {formatDate(app.date_applied)}</span>}
        <ListingLink url={app.listing_url} />
      </div>
      <div className="mt-2.5 empty:hidden">
        <NextStep app={app} today={h.today} />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-1">
        <StatusSelect app={app} onStatus={h.onStatus} />
        <RowActions app={app} onEdit={h.onEdit} onDelete={h.onDelete} />
      </div>
    </article>
  );
}

export function BoardColumn({ status, apps, wide = false, ...h }: { status: Status; apps: Application[]; wide?: boolean } & Handlers) {
  const [over, setOver] = useState(false);
  return (
    <section
      aria-label={`${status} applications`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        h.onStatus(e.dataTransfer.getData("text/plain"), status);
      }}
      className={`min-w-0 rounded-2xl p-2.5 transition-colors ${over ? "bg-pine-200" : "bg-pine-100/70"}`}
    >
      <h2 className="flex items-center gap-2 px-1.5 py-1 text-sm font-semibold">
        <span className={`h-2.5 w-2.5 rounded-full ${STATUS_DOT[status]}`} aria-hidden="true" />
        {status}
        <span className="ml-auto font-normal text-muted">{apps.length}</span>
      </h2>
      <div className={`mt-2 grid gap-2.5 ${wide ? "sm:grid-cols-2" : ""}`}>
        {apps.map((app) => (
          <ApplicationCard key={app.id} app={app} draggable {...h} />
        ))}
      </div>
      {apps.length === 0 && (
        <p className="rounded-xl border border-dashed border-pine-300 px-3 py-4 text-center text-xs text-muted">
          Nothing here
        </p>
      )}
    </section>
  );
}

/** A table on wide screens; the same cards as the board on narrow ones. */
export function ListView({ apps, ...h }: { apps: Application[] } & Handlers) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {apps.map((app) => (
          <ApplicationCard key={app.id} app={app} {...h} />
        ))}
      </div>
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-white lg:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-pine-50 text-muted">
            <tr>
              {["Company and role", "Location", "Applied", "Status", "Next step"].map((label) => (
                <th key={label} scope="col" className="px-4 py-3 font-semibold">{label}</th>
              ))}
              <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {apps.map((app) => (
              <tr key={app.id} className="border-b border-line last:border-0 hover:bg-mist">
                <td className="max-w-xs px-4 py-3">
                  <div className="font-display text-base font-semibold">{app.company}</div>
                  <div>{app.role_title}</div>
                  <div className="flex gap-3 text-xs text-muted">
                    {app.salary_text}
                    <ListingLink url={app.listing_url} />
                  </div>
                </td>
                <td className="px-4 py-3">
                  {app.location ?? "—"}
                  {app.work_type && <div className="text-xs text-muted">{app.work_type}</div>}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {app.date_applied ? formatDate(app.date_applied) : "—"}
                </td>
                <td className="px-4 py-3"><StatusSelect app={app} onStatus={h.onStatus} /></td>
                <td className="px-4 py-3"><NextStep app={app} today={h.today} /></td>
                <td className="px-4 py-3"><RowActions app={app} onEdit={h.onEdit} onDelete={h.onDelete} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
