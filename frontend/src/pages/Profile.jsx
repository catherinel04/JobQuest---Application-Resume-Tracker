import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { api } from "../lib/api.js";
import { initials } from "../lib/constants";

const COLORS = ["#7C5CFC", "#D6478A", "#5B8DEF", "#22B07D", "#E08A2E"];
const STATUSES = ["Actively Looking", "Open to Offers", "Not Looking"];

export default function Profile({ profile, onSaved }) {
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  if (!form) return <div className="px-10 py-8 text-sm text-ink/40">Loading profile...</div>;

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    setSaved(false);
  }

  async function save(e) {
    e.preventDefault();
    await api.updateProfile(form);
    onSaved?.();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-8 sm:px-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">Profile</h1>
      <p className="mt-1 text-ink/50">This is how JobQuest greets you and labels your search.</p>

      <form onSubmit={save} className="mt-6 space-y-5 rounded-2xl border border-black/5 bg-white p-6 shadow-card">
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white"
            style={{ backgroundColor: form.avatarColor }}
          >
            {initials(form.name || "Jane Doe")}
          </div>
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => set("avatarColor", c)}
                className="h-7 w-7 rounded-full ring-2 ring-offset-2"
                style={{ backgroundColor: c, "--tw-ring-color": form.avatarColor === c ? c : "transparent" }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Full name">
            <input className="input" value={form.name || ""} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="Email">
            <input className="input" type="email" value={form.email || ""} onChange={(e) => set("email", e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Current / target title">
            <input className="input" value={form.title || ""} onChange={(e) => set("title", e.target.value)} />
          </Field>
          <Field label="Location preference">
            <input className="input" value={form.location || ""} onChange={(e) => set("location", e.target.value)} />
          </Field>
        </div>

        <Field label="Search status">
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => set("status", s)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  form.status === s ? "bg-jq-gradient text-white" : "bg-mist text-ink/60"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Bio / notes">
          <textarea className="input" rows={3} value={form.bio || ""} onChange={(e) => set("bio", e.target.value)} />
        </Field>

        <div className="flex items-center gap-3 pt-1">
          <button type="submit" className="rounded-full bg-jq-gradient px-5 py-2.5 text-sm font-bold text-white shadow-card">
            Save changes
          </button>
          {saved && (
            <span className="flex items-center gap-1 text-sm font-semibold text-emerald-600">
              <Check size={15} /> Saved
            </span>
          )}
        </div>
      </form>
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
