import type { Application } from "@/lib/types";

const COLUMNS: [header: string, key: keyof Application][] = [
  ["Company", "company"],
  ["Role", "role_title"],
  ["Location", "location"],
  ["Work type", "work_type"],
  ["Salary", "salary_text"],
  ["Source", "source"],
  ["Listing URL", "listing_url"],
  ["Date applied", "date_applied"],
  ["Status", "status"],
  ["Contact", "contact_name"],
  ["Next step", "next_step"],
  ["Next step date", "next_step_date"],
  ["Notes", "notes"],
];

function csvCell(value: string | null): string {
  let v = value ?? "";
  // Stop spreadsheets from running pasted text as a formula.
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function exportCsv(rows: Application[]) {
  const lines = [
    COLUMNS.map(([header]) => header).join(","),
    ...rows.map((row) => COLUMNS.map(([, key]) => csvCell(row[key])).join(",")),
  ];
  // The leading BOM makes Excel read accents and dashes correctly.
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "job-applications.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
