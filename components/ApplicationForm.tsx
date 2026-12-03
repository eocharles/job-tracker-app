"use client";

import { useEffect, useRef, useState } from "react";
import { STATUSES, WORK_TYPES, type Application } from "@/lib/types";
import { createApplication, updateApplication } from "@/app/dashboard/actions";

const labelClass = "block text-sm font-medium";

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required = false,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className={labelClass}>
      {label}
      {required ? " *" : ""}
      <input
        type={type}
        name={name}
        required={required}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        className="field mt-1"
      />
    </label>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="font-display text-base font-semibold text-pine-700">{title}</legend>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

/** Slide-over form. Render it with a `key` per application so fields never carry over. */
export default function ApplicationForm({
  application,
  onClose,
}: {
  application?: Application;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dirty = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function requestClose() {
    if (dirty.current && !window.confirm("Discard your unsaved changes?")) return;
    onClose();
  }

  // onSubmit rather than `action`: React resets a form after its action runs,
  // which would wipe everything typed when a save fails.
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setError(null);
    setBusy(true);
    try {
      const result = application
        ? await updateApplication(application.id, formData)
        : await createApplication(formData);
      if (result.error) setError(result.error);
      else onClose();
    } catch {
      setError("Could not save. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="application-form-title"
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      className="drawer m-0 ml-auto h-dvh max-h-none w-full max-w-xl bg-white text-ink shadow-2xl"
    >
      <form
        onSubmit={handleSubmit}
        onChange={() => {
          dirty.current = true;
        }}
        className="flex h-full flex-col"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <h2 id="application-form-title" className="font-display text-2xl font-bold">
            {application ? "Edit application" : "Add an application"}
          </h2>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close form"
            className="rounded-lg p-2 text-muted hover:bg-pine-50 hover:text-ink"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto px-5 py-6 sm:px-6">
          <Section title="The job">
            <Field label="Company" name="company" required defaultValue={application?.company} />
            <Field label="Role title" name="role_title" required defaultValue={application?.role_title} />
            <Field label="Location" name="location" defaultValue={application?.location} placeholder="Toronto, ON (Hybrid)" />
            <label className={labelClass}>
              Work type
              <select name="work_type" defaultValue={application?.work_type ?? ""} className="field mt-1">
                <option value="">—</option>
                {WORK_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
            <Field label="Salary (as listed)" name="salary_text" defaultValue={application?.salary_text} placeholder="$70,000–$80,000" />
            <Field label="Listing link" name="listing_url" type="url" defaultValue={application?.listing_url} placeholder="https://…" />
          </Section>

          <Section title="Where it stands">
            <label className={labelClass}>
              Status
              <select name="status" defaultValue={application?.status ?? "Saved"} className="field mt-1">
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <Field label="Date applied" name="date_applied" type="date" defaultValue={application?.date_applied} />
            <Field label="Source" name="source" defaultValue={application?.source} placeholder="LinkedIn, company site…" />
            <Field label="Contact" name="contact_name" defaultValue={application?.contact_name} />
          </Section>

          <Section title="What happens next">
            <Field label="Next step" name="next_step" defaultValue={application?.next_step} placeholder="Follow up with recruiter" />
            <Field label="Next step date" name="next_step_date" type="date" defaultValue={application?.next_step_date} />
            <label className={`${labelClass} sm:col-span-2`}>
              Notes
              <textarea name="notes" rows={4} defaultValue={application?.notes ?? ""} className="field mt-1" />
            </label>
          </Section>
        </div>

        <div className="border-t border-line px-5 py-4 sm:px-6">
          {error && (
            <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn btn-primary">
              {busy ? "Saving…" : application ? "Save changes" : "Add application"}
            </button>
            <button type="button" onClick={requestClose} className="btn btn-quiet">
              Cancel
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
