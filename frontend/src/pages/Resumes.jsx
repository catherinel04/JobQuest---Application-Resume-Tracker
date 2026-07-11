import { useEffect, useRef, useState } from "react";
import { Plus, FileText, X, Trash2, UploadCloud, Sparkles, Loader2 } from "lucide-react";
import { api } from "../lib/api.js";
import { formatDate } from "../lib/constants";

const SKILL_COLORS = ["#7C5CFC", "#5B8DEF", "#D6478A", "#22B07D", "#E08A2E"];

function AddResumeModal({ open, onClose, onSubmit }) {
  const [name, setName] = useState("");
  const [skillsText, setSkillsText] = useState("");

  if (!open) return null;

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({
      name: name.trim(),
      skills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setName("");
    setSkillsText("");
  }

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-ink/40 px-4 py-8 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">Add resume</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-ink/40 hover:bg-mist">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink/50">Resume name</span>
            <input autoFocus className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Frontend Engineer v3" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink/50">Skills it highlights (comma separated)</span>
            <input className="input" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="React, TypeScript, Design Systems" />
          </label>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-semibold text-ink/50 hover:bg-mist">
              Cancel
            </button>
            <button type="submit" className="rounded-full bg-jq-gradient px-5 py-2 text-sm font-semibold text-white shadow-card">
              Add resume
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ResumeCard({ resume, onDelete }) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <FileText size={20} />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display font-bold text-ink">{resume.name}</p>
            <p className="text-xs text-ink/40">Added {formatDate(resume.addedDate)}</p>
          </div>
        </div>
        <button onClick={() => onDelete(resume.id)} className="shrink-0 rounded-lg p-1.5 text-ink/30 hover:bg-mist hover:text-red-500">
          <Trash2 size={15} />
        </button>
      </div>
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {resume.skills.length === 0 && <span className="text-xs text-ink/35">No skills tagged yet.</span>}
        {resume.skills.map((s, i) => (
          <span
            key={s}
            className="rounded-full px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: `${SKILL_COLORS[i % SKILL_COLORS.length]}1A`,
              color: SKILL_COLORS[i % SKILL_COLORS.length],
            }}
          >
            {s}
          </span>
        ))}
      </div>
      {resume.latestReview && (
        <div className="mt-4 rounded-xl bg-mist p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-ink/40">Last AI review</span>
            <span className="font-display text-lg font-extrabold text-violet-600">{resume.latestReview.overallScore}/100</span>
          </div>
          <p className="mt-1 text-xs text-ink/50 line-clamp-2">{resume.latestReview.summary}</p>
        </div>
      )}
    </div>
  );
}

function ScoreBar({ label, value }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs font-semibold text-ink/50">
        <span className="capitalize">{label}</span>
        <span>{value}/100</span>
      </div>
      <div className="h-2 rounded-full bg-mist">
        <div className="h-2 rounded-full bg-jq-gradient" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function AiReviewer({ resumes, onReviewed }) {
  const [resumeId, setResumeId] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  async function runReview(e) {
    e.preventDefault();
    if (!resumeId) {
      setError("Pick which resume this feedback is for.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const file = fileRef.current?.files?.[0];
      const updated = await api.reviewResume(resumeId, { resumeText, targetRole, file });
      setResult(updated.latestReview);
      onReviewed(updated);
    } catch (err) {
      setError(err.message || "Review failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-card">
      <div className="mb-1 flex items-center gap-2">
        <Sparkles size={18} className="text-violet-600" />
        <h2 className="font-display text-lg font-bold text-ink">AI Resume Reviewer</h2>
      </div>
      <p className="mb-4 text-sm text-ink/45">
        Paste your resume text (or upload a .txt export) and get a scored review. This is a first pass built on
        OpenAI — richer PDF parsing and rewrite suggestions are coming later.
      </p>

      <form onSubmit={runReview} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink/50">Which resume</span>
            <select className="input" value={resumeId} onChange={(e) => setResumeId(e.target.value)}>
              <option value="">Select a resume</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink/50">Target role (optional)</span>
            <input className="input" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="e.g. Senior Frontend Engineer" />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink/50">Resume text</span>
          <textarea
            className="input"
            rows={6}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your resume content here..."
          />
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-violet-600">
          <UploadCloud size={15} />
          <span>Or upload a .txt file instead</span>
          <input ref={fileRef} type="file" accept=".txt" className="hidden" onChange={() => setResumeText("")} />
        </label>

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 rounded-full bg-jq-gradient px-5 py-2.5 text-sm font-bold text-white shadow-card disabled:opacity-60"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {loading ? "Reviewing..." : "Review resume"}
        </button>
      </form>

      {result && (
        <div className="mt-6 rounded-2xl border border-violet-100 bg-violet-50/40 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-violet-500">
                Overall score {result.source === "mock" && "(mock — add an API key for real feedback)"}
              </p>
              <p className="font-display text-4xl font-extrabold text-ink">{result.overallScore}<span className="text-lg text-ink/30">/100</span></p>
            </div>
          </div>
          <p className="mt-2 text-sm text-ink/70">{result.summary}</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {Object.entries(result.scores).map(([k, v]) => (
              <ScoreBar key={k} label={k} value={v} />
            ))}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-emerald-600">Strengths</p>
              <ul className="space-y-1 text-sm text-ink/70">
                {result.strengths.map((s, i) => (
                  <li key={i}>· {s}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-amber-600">To improve</p>
              <ul className="space-y-1 text-sm text-ink/70">
                {result.improvements.map((s, i) => (
                  <li key={i}>· {s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setResumes(await api.listResumes());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(data) {
    await api.createResume(data);
    setModalOpen(false);
    await load();
  }
  async function handleDelete(id) {
    if (!confirm("Delete this resume?")) return;
    await api.deleteResume(id);
    await load();
  }
  function handleReviewed(updated) {
    setResumes((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 sm:px-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-ink">Resumes</h1>
          <p className="mt-1 text-sm text-ink/50">{resumes.length} on file</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 rounded-full bg-jq-gradient px-5 py-2.5 text-sm font-bold text-white shadow-card"
        >
          <Plus size={17} /> Add resume
        </button>
      </div>

      {loading && <p className="text-sm text-ink/40">Loading resumes...</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        {resumes.map((r) => (
          <ResumeCard key={r.id} resume={r} onDelete={handleDelete} />
        ))}
      </div>

      <div className="mt-8">
        <AiReviewer resumes={resumes} onReviewed={handleReviewed} />
      </div>

      <AddResumeModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleAdd} />
    </div>
  );
}
