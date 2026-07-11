import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { STATUS_ORDER } from "../lib/constants";

const EMPTY = {
  company: "",
  title: "",
  location: "",
  salaryMin: "",
  salaryMax: "",
  jobType: "Full-time · Remote",
  jobUrl: "",
  resumeId: "",
  notes: "",
  status: "Applied",
};

export default function ApplicationFormModal({ open, onClose, onSubmit, resumes, initial }) {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    if (initial) {
      setForm({
        company: initial.company || "",
        title: initial.title || "",
        location: initial.location || "",
        salaryMin: initial.salaryMin ?? "",
        salaryMax: initial.salaryMax ?? "",
        jobType: initial.jobType || "Full-time · Remote",
        jobUrl: initial.jobUrl || "",
        resumeId: initial.resumeId || "",
        notes: initial.notes || "",
        status: initial.status || "Applied",
      });
    } else {
      setForm(EMPTY);
    }
  }, [initial, open]);

  if (!open) return null;

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function submit(e) {
    e.preventDefault();
    if (!form.company || !form.title) return;
    onSubmit({
      ...form,
      salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
      salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
    });
  }

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-ink/40 px-4 py-8 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">
            {initial ? "Edit application" : "Add application"}
          </h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-ink/40 hover:bg-mist">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Company">
              <input
                required
                className="input"
                value={form.company}
                onChange={(e) => set("company", e.target.value)}
                placeholder="e.g. Arc Browser"
              />
            </Field>
            <Field label="Job title">
              <input
                required
                className="input"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Brand Designer"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Location">
              <input
                className="input"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="e.g. Remote"
              />
            </Field>
            <Field label="Type">
              <input
                className="input"
                value={form.jobType}
                onChange={(e) => set("jobType", e.target.value)}
                placeholder="Full-time · Remote"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Salary min">
              <input
                type="number"
                className="input"
                value={form.salaryMin}
                onChange={(e) => set("salaryMin", e.target.value)}
                placeholder="95000"
              />
            </Field>
            <Field label="Salary max">
              <input
                type="number"
                className="input"
                value={form.salaryMax}
                onChange={(e) => set("salaryMax", e.target.value)}
                placeholder="115000"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Resume used">
              <select className="input" value={form.resumeId} onChange={(e) => set("resumeId", e.target.value)}>
                <option value="">None selected</option>
                {resumes?.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </Field>
            {!initial && (
              <Field label="Initial status">
                <select className="input" value={form.status} onChange={(e) => set("status", e.target.value)}>
                  {STATUS_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </div>

          <Field label="Job link">
            <input
              className="input"
              value={form.jobUrl}
              onChange={(e) => set("jobUrl", e.target.value)}
              placeholder="https://..."
            />
          </Field>

          <Field label="Notes">
            <textarea
              className="input"
              rows={3}
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="Anything worth remembering about this one..."
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-semibold text-ink/50 hover:bg-mist">
              Cancel
            </button>
            <button type="submit" className="rounded-full bg-jq-gradient px-5 py-2 text-sm font-semibold text-white shadow-card">
              {initial ? "Save changes" : "Add application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-ink/50">{label}</span>
      {children}
    </label>
  );
}
