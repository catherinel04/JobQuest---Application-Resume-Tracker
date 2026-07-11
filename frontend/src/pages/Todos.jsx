import { useEffect, useState } from "react";
import { Plus, Check, Trash2, Pencil, Briefcase, CalendarClock } from "lucide-react";
import { api } from "../lib/api.js";
import { formatDate, relativeDue, daysUntil } from "../lib/constants";

function urgencyColor(dueDate, done) {
  if (done) return "#94A3B8";
  const d = daysUntil(dueDate);
  if (d === null) return "#B3ADC7";
  if (d < 0) return "#E14D64";
  if (d <= 2) return "#E08A2E";
  if (d <= 7) return "#7C5CFC";
  return "#22B07D";
}

function AddTodoBar({ onAdd }) {
  const [text, setText] = useState("");
  const [dueDate, setDueDate] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    await onAdd({ text: text.trim(), dueDate: dueDate ? new Date(dueDate).toISOString() : null });
    setText("");
    setDueDate("");
  }

  return (
    <form onSubmit={submit} className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-black/5 bg-white p-3 shadow-card">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add a to-do... e.g. Follow up with Loom recruiter"
        className="min-w-[220px] flex-1 rounded-xl bg-mist px-3.5 py-2.5 text-sm outline-none placeholder:text-ink/30"
      />
      <input
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        className="rounded-xl bg-mist px-3.5 py-2.5 text-sm outline-none"
      />
      <button
        type="submit"
        className="flex items-center gap-1.5 rounded-xl bg-jq-gradient px-4 py-2.5 text-sm font-bold text-white shadow-card"
      >
        <Plus size={16} /> Add
      </button>
    </form>
  );
}

function TodoItem({ todo, onToggle, onDelete, onSave }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(todo.text);
  const [dueDate, setDueDate] = useState(todo.dueDate ? todo.dueDate.slice(0, 10) : "");
  const color = urgencyColor(todo.dueDate, todo.done);

  async function save() {
    await onSave(todo.id, { text, dueDate: dueDate ? new Date(dueDate).toISOString() : null });
    setEditing(false);
  }

  return (
    <div className="relative flex gap-4 pb-7 pl-1 last:pb-0">
      <div className="flex flex-col items-center">
        <button
          onClick={() => onToggle(todo)}
          className="z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 bg-white transition"
          style={{ borderColor: color, backgroundColor: todo.done ? color : "white" }}
        >
          {todo.done && <Check size={13} className="text-white" />}
        </button>
        <div className="w-px flex-1 bg-black/10" />
      </div>

      <div className="flex-1 rounded-2xl border border-black/5 bg-white p-4 shadow-card">
        {editing ? (
          <div className="space-y-2">
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} />
            <input type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            <div className="flex gap-2">
              <button onClick={save} className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white">
                Save
              </button>
              <button onClick={() => setEditing(false)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-ink/50">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className={`font-semibold ${todo.done ? "text-ink/30 line-through" : "text-ink"}`}>{todo.text}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-ink/45">
                <span className="flex items-center gap-1 font-semibold" style={{ color }}>
                  <CalendarClock size={12} /> {relativeDue(todo.dueDate)}
                </span>
                {todo.dueDate && <span>{formatDate(todo.dueDate)}</span>}
                {todo.company && (
                  <span className="flex items-center gap-1">
                    <Briefcase size={12} /> {todo.company} · {todo.title}
                  </span>
                )}
              </div>
            </div>
            <div className="flex shrink-0 gap-1">
              <button onClick={() => setEditing(true)} className="rounded-lg p-1.5 text-ink/30 hover:bg-mist hover:text-ink">
                <Pencil size={14} />
              </button>
              <button onClick={() => onDelete(todo.id)} className="rounded-lg p-1.5 text-ink/30 hover:bg-mist hover:text-red-500">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Todos({ onDataChange }) {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setTodos(await api.listTodos());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(data) {
    await api.createTodo(data);
    await load();
    onDataChange?.();
  }
  async function handleToggle(todo) {
    await api.updateTodo(todo.id, { done: !todo.done });
    await load();
    onDataChange?.();
  }
  async function handleDelete(id) {
    await api.deleteTodo(id);
    await load();
    onDataChange?.();
  }
  async function handleSave(id, data) {
    await api.updateTodo(id, data);
    await load();
  }

  const open = todos.filter((t) => !t.done);
  const done = todos.filter((t) => t.done);

  return (
    <div className="mx-auto max-w-3xl px-6 py-8 sm:px-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">To-Dos</h1>
      <p className="mt-1 text-ink/50">Everything on your plate, soonest due date first.</p>

      <div className="mt-6">
        <AddTodoBar onAdd={handleAdd} />

        {loading && <p className="text-sm text-ink/40">Loading...</p>}

        {!loading && open.length > 0 && (
          <div className="mb-8">
            {open.map((t) => (
              <TodoItem key={t.id} todo={t} onToggle={handleToggle} onDelete={handleDelete} onSave={handleSave} />
            ))}
          </div>
        )}

        {!loading && open.length === 0 && (
          <div className="mb-8 rounded-2xl border border-dashed border-black/10 bg-white p-8 text-center">
            <p className="font-display font-bold text-ink">Nothing due — nice work.</p>
            <p className="mt-1 text-sm text-ink/45">Add a task above to get started.</p>
          </div>
        )}

        {!loading && done.length > 0 && (
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-ink/35">Completed ({done.length})</p>
            {done.map((t) => (
              <TodoItem key={t.id} todo={t} onToggle={handleToggle} onDelete={handleDelete} onSave={handleSave} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
