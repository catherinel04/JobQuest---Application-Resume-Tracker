import { useEffect, useMemo, useState } from "react";
import { Search, Plus, ChevronDown } from "lucide-react";
import ApplicationCard from "../components/ApplicationCard.jsx";
import ApplicationFormModal from "../components/ApplicationFormModal.jsx";
import { STATUS_ORDER } from "../lib/constants";
import { api } from "../lib/api.js";

export default function Applications({ onDataChange }) {
  const [apps, setApps] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [location, setLocation] = useState("all");
  const [sort, setSort] = useState("date");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const [appsRes, resumesRes, locationsRes] = await Promise.all([
      api.listApplications({ search, status, location, sort }),
      api.listResumes(),
      api.getLocations(),
    ]);
    setApps(appsRes);
    setResumes(resumesRes);
    setLocations(locationsRes);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, location, sort]);

  const stats = useMemo(
    () => ({
      total: apps.length,
      showing: apps.length,
    }),
    [apps]
  );

  async function handleCreate(data) {
    await api.createApplication(data);
    setModalOpen(false);
    await load();
    onDataChange?.();
  }

  async function handleEditSubmit(data) {
    await api.updateApplication(editingApp.id, data);
    setEditingApp(null);
    await load();
    onDataChange?.();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this application? This can't be undone.")) return;
    await api.deleteApplication(id);
    await load();
    onDataChange?.();
  }

  function handleCardChange(updated) {
    setApps((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 sm:px-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-ink">Applications</h1>
          <p className="mt-1 text-sm text-ink/50">
            {stats.total} total · {stats.showing} showing
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 rounded-full bg-jq-gradient px-5 py-2.5 text-sm font-bold text-white shadow-card"
        >
          <Plus size={17} /> New Application
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-3 rounded-2xl border border-black/5 bg-white p-3 shadow-card">
        <div className="flex flex-1 min-w-[200px] items-center gap-2 rounded-xl bg-mist px-3 py-2">
          <Search size={16} className="text-ink/30" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, title, location..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink/30"
          />
        </div>

        <SelectPill value={status} onChange={setStatus} label="All statuses">
          <option value="all">All statuses</option>
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </SelectPill>

        <SelectPill value={location} onChange={setLocation} label="All locations">
          <option value="all">All locations</option>
          {locations.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </SelectPill>

        <SelectPill value={sort} onChange={setSort} label="Sort">
          <option value="date">Sort: Date</option>
          <option value="status">Sort: Status</option>
          <option value="company">Sort: Company</option>
          <option value="salary">Sort: Salary</option>
        </SelectPill>
      </div>

      <div className="space-y-4">
        {loading && <p className="text-sm text-ink/40">Loading applications...</p>}
        {!loading && apps.length === 0 && (
          <div className="rounded-2xl border border-dashed border-black/10 bg-white p-10 text-center">
            <p className="font-display text-lg font-bold text-ink">No applications match yet</p>
            <p className="mt-1 text-sm text-ink/50">Try clearing filters, or add your next application above.</p>
          </div>
        )}
        {apps.map((app) => (
          <ApplicationCard
            key={app.id}
            app={app}
            resumes={resumes}
            onChange={handleCardChange}
            onDelete={handleDelete}
            onEdit={(a) => setEditingApp(a)}
          />
        ))}
      </div>

      <ApplicationFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
        resumes={resumes}
      />
      <ApplicationFormModal
        open={!!editingApp}
        onClose={() => setEditingApp(null)}
        onSubmit={handleEditSubmit}
        resumes={resumes}
        initial={editingApp}
      />
    </div>
  );
}

function SelectPill({ value, onChange, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-xl border border-black/10 bg-white py-2 pl-3.5 pr-8 text-sm font-medium text-ink outline-none"
      >
        {children}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/30" />
    </div>
  );
}
