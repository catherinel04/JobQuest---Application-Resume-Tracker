import { useState } from "react";
import {
  ChevronDown,
  MapPin,
  ExternalLink,
  Pencil,
  Trash2,
  Plus,
  FileText,
  Check,
} from "lucide-react";
import StatusDropdown from "./StatusDropdown.jsx";
import { statusStyle, formatSalary, formatDate, initials } from "../lib/constants";
import { api } from "../lib/api.js";

function CompanyAvatar({ name, color }) {
  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
      style={{ backgroundColor: color }}
    >
      {initials(name)}
    </div>
  );
}

function StatusTimeline({ history }) {
  if (!history?.length) return <p className="text-sm text-ink/40">No status changes logged yet.</p>;
  return (
    <div className="flex items-start gap-0 overflow-x-auto scrollbar-thin pb-1">
      {history.map((h, i) => {
        const style = statusStyle(h.status);
        const isLast = i === history.length - 1;
        return (
          <div key={h.id} className="flex items-center">
            <div className="flex flex-col items-center px-1 min-w-[92px]">
              <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
              <span className={`mt-2 text-xs font-semibold ${style.text}`}>{h.status}</span>
              <span className="text-[11px] text-ink/40">{formatDate(h.date)}</span>
            </div>
            {!isLast && <div className="h-px w-8 bg-black/10 -mt-4" />}
          </div>
        );
      })}
    </div>
  );
}

function RoundRow({ round, appId, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(round.name);
  const [date, setDate] = useState(round.date ? round.date.slice(0, 10) : "");
  const [notes, setNotes] = useState(round.notes || "");

  async function save() {
    const updated = await api.updateRound(appId, round.id, {
      name,
      date: date ? new Date(date).toISOString() : null,
      notes,
    });
    setEditing(false);
    onSaved(updated);
  }

  async function remove() {
    const updated = await api.deleteRound(appId, round.id);
    onSaved(updated);
  }

  if (editing) {
    return (
      <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-3 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <input
            className="rounded-lg border border-black/10 px-2.5 py-1.5 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Round name"
          />
          <input
            type="date"
            className="rounded-lg border border-black/10 px-2.5 py-1.5 text-sm"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <textarea
          className="w-full rounded-lg border border-black/10 px-2.5 py-1.5 text-sm"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes"
        />
        <div className="flex gap-2">
          <button onClick={save} className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white">
            Save
          </button>
          <button onClick={() => setEditing(false)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-ink/50">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-black/5 bg-mist/60 p-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink">{round.name}</p>
        <p className="text-xs text-ink/40">{formatDate(round.date)}</p>
        {round.notes && <p className="mt-1 text-xs text-ink/60">{round.notes}</p>}
      </div>
      <div className="flex shrink-0 gap-1">
        <button onClick={() => setEditing(true)} className="rounded-lg p-1.5 text-ink/40 hover:bg-white hover:text-ink">
          <Pencil size={13} />
        </button>
        <button onClick={remove} className="rounded-lg p-1.5 text-ink/40 hover:bg-white hover:text-red-500">
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

function AddRoundForm({ appId, onSaved }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (!name) return;
    const updated = await api.addRound(appId, {
      name,
      date: date ? new Date(date).toISOString() : null,
      notes,
    });
    setName("");
    setDate("");
    setNotes("");
    setOpen(false);
    onSaved(updated);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-700"
      >
        <Plus size={14} /> Add round
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-2 rounded-xl border border-dashed border-violet-300 p-3">
      <div className="grid grid-cols-2 gap-2">
        <input
          autoFocus
          className="rounded-lg border border-black/10 px-2.5 py-1.5 text-sm"
          placeholder="e.g. Technical Interview"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="date"
          className="rounded-lg border border-black/10 px-2.5 py-1.5 text-sm"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      <textarea
        className="w-full rounded-lg border border-black/10 px-2.5 py-1.5 text-sm"
        rows={2}
        placeholder="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
      <div className="flex gap-2">
        <button type="submit" className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white">
          Add round
        </button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-ink/50">
          Cancel
        </button>
      </div>
    </form>
  );
}

function TodoRow({ todo, appId, onSaved }) {
  async function toggle() {
    await api.updateTodo(todo.id, { done: !todo.done });
    onSaved(await api.getApplication(appId));
  }
  async function remove() {
    await api.deleteTodo(todo.id);
    onSaved(await api.getApplication(appId));
  }
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-black/5 bg-mist/60 px-3 py-2">
      <button
        onClick={toggle}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
          todo.done ? "border-violet-500 bg-violet-500 text-white" : "border-black/20"
        }`}
      >
        {todo.done && <Check size={12} />}
      </button>
      <p className={`flex-1 text-sm ${todo.done ? "text-ink/30 line-through" : "text-ink/80"}`}>{todo.text}</p>
      {todo.dueDate && <span className="text-xs text-ink/40">{formatDate(todo.dueDate)}</span>}
      <button onClick={remove} className="rounded-lg p-1 text-ink/30 hover:text-red-500">
        <Trash2 size={13} />
      </button>
    </div>
  );
}

function AddTodoForm({ appId, onSaved }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [dueDate, setDueDate] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (!text) return;
    const updated = await api.addAppTodo(appId, {
      text,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    });
    setText("");
    setDueDate("");
    setOpen(false);
    onSaved(updated);
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-700">
        <Plus size={14} /> Add task
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap gap-2 rounded-xl border border-dashed border-violet-300 p-3">
      <input
        autoFocus
        className="min-w-[160px] flex-1 rounded-lg border border-black/10 px-2.5 py-1.5 text-sm"
        placeholder="Task"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <input
        type="date"
        className="rounded-lg border border-black/10 px-2.5 py-1.5 text-sm"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
      />
      <button type="submit" className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white">
        Add
      </button>
      <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-ink/50">
        Cancel
      </button>
    </form>
  );
}

export default function ApplicationCard({ app, resumes, onChange, onDelete, onEdit }) {
  const [expanded, setExpanded] = useState(false);
  const [local, setLocal] = useState(app);
  const style = statusStyle(local.status);

  function apply(updated) {
    setLocal(updated);
    onChange(updated);
  }

  async function handleStatusChange(status) {
    const updated = await api.updateStatus(local.id, status);
    apply(updated);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-card">
      <div className="flex" style={{ borderLeft: `4px solid ${style.solid}` }}>
        <div className="flex w-full flex-col gap-3 p-5 sm:flex-row sm:items-center sm:gap-4">
          <button
            className="flex flex-1 items-center gap-3.5 text-left min-w-0"
            onClick={() => setExpanded((e) => !e)}
          >
            <CompanyAvatar name={local.company} color={style.solid} />
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold" style={{ color: style.solid }}>
                {local.company}
                <span className="ml-2 font-sans text-sm font-medium text-ink/70">{local.title}</span>
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {formatSalary(local.salaryMin, local.salaryMax)}
                </span>
                {local.location && (
                  <span className="flex items-center gap-1 text-xs text-ink/50">
                    <MapPin size={12} /> {local.location}
                  </span>
                )}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2 sm:shrink-0">
            <StatusDropdown status={local.status} onChange={handleStatusChange} />
            <button
              onClick={() => setExpanded((e) => !e)}
              className="rounded-full p-1.5 text-ink/40 hover:bg-mist"
              aria-label={expanded ? "Collapse" : "Expand"}
            >
              <ChevronDown size={18} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="space-y-5 border-t border-black/5 px-5 pb-5 pt-4 sm:pl-[35px]">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink/35">Date Applied</p>
              <p className="text-sm font-semibold text-ink">{formatDate(local.createdAt)}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink/35">Resume</p>
              <p className="flex items-center gap-1 text-sm font-semibold text-ink">
                <FileText size={13} className="text-ink/30" />
                {local.resumeName || "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink/35">Type</p>
              <p className="text-sm font-semibold text-ink">{local.jobType}</p>
            </div>
          </div>

          {local.notes && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-amber-600">Notes</p>
              <p className="mt-1 text-sm text-ink/80">{local.notes}</p>
            </div>
          )}

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink/35">
              Status History
            </p>
            <StatusTimeline history={local.statusHistory} />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink/35">
                Interview Rounds ({local.interviewRounds?.length || 0})
              </p>
              <AddRoundForm appId={local.id} onSaved={apply} />
            </div>
            <div className="space-y-2">
              {local.interviewRounds?.length ? (
                local.interviewRounds.map((r) => (
                  <RoundRow key={r.id} round={r} appId={local.id} onSaved={apply} />
                ))
              ) : (
                <p className="text-sm text-ink/40">No rounds logged yet.</p>
              )}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink/35">
                To-Dos ({local.todos?.filter((t) => !t.done).length || 0} open)
              </p>
              <AddTodoForm appId={local.id} onSaved={apply} />
            </div>
            <div className="space-y-2">
              {local.todos?.length ? (
                local.todos.map((t) => <TodoRow key={t.id} todo={t} appId={local.id} onSaved={apply} />)
              ) : (
                <p className="text-sm text-ink/40">No tasks yet.</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {local.jobUrl && (
              <a
                href={local.jobUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-full bg-violet-50 px-3.5 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100"
              >
                <ExternalLink size={13} /> View Job
              </a>
            )}
            <button
              onClick={() => onEdit(local)}
              className="flex items-center gap-1.5 rounded-full bg-violet-50 px-3.5 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100"
            >
              <Pencil size={13} /> Edit
            </button>
            <button
              onClick={() => onDelete(local.id)}
              className="flex items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
            >
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
