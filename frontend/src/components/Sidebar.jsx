import { NavLink } from "react-router-dom";
import { LayoutGrid, Briefcase, CheckSquare, FileText, Sparkles, Pencil } from "lucide-react";
import { initials } from "../lib/constants";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutGrid, end: true },
  { to: "/applications", label: "Applications", icon: Briefcase, badgeKey: "applications" },
  { to: "/todos", label: "To-Dos", icon: CheckSquare, badgeKey: "todos" },
  { to: "/resumes", label: "Resumes", icon: FileText },
];

export default function Sidebar({ counts, profile }) {
  return (
    <aside className="hidden md:flex md:w-[260px] shrink-0 flex-col h-screen sticky top-0 border-r border-black/5 bg-white/60 backdrop-blur-sm">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-jq-gradient text-white shadow-card">
          <Sparkles size={18} strokeWidth={2.5} />
        </div>
        <div>
          <p className="font-display font-bold text-lg leading-none text-ink">JobQuest</p>
          <p className="text-xs text-ink/50 mt-1">Track · Apply · Land</p>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1.5">
        {NAV.map(({ to, label, icon: Icon, end, badgeKey }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-[15px] font-semibold transition-colors ${
                isActive
                  ? "bg-jq-gradient text-white shadow-card"
                  : "text-ink/70 hover:bg-violet-50 hover:text-ink"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3">
                  <Icon size={19} strokeWidth={2.25} />
                  {label}
                </span>
                {badgeKey && counts?.[badgeKey] > 0 && (
                  <span
                    className={`min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-xs font-bold ${
                      isActive ? "bg-white/25 text-white" : "bg-violet-100 text-violet-600"
                    }`}
                  >
                    {counts[badgeKey]}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <NavLink
        to="/profile"
        className={({ isActive }) =>
          `group m-4 flex items-center gap-3 rounded-2xl border p-3 transition-colors ${
            isActive ? "border-violet-300 bg-violet-50" : "border-black/5 bg-white hover:bg-violet-50"
          }`
        }
      >
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
          style={{ backgroundColor: profile?.avatarColor || "#7C5CFC" }}
        >
          {initials(profile?.name || "Jane Doe")}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{profile?.name || "Jane Doe"}</p>
          <p className="truncate text-xs text-ink/50">{profile?.email || "jane@example.com"}</p>
        </div>
        <Pencil size={14} className="text-ink/30 group-hover:text-ink/60" />
        <span className="sr-only">Edit profile</span>
      </NavLink>
      {profile?.status && (
        <div className="mx-4 mb-4 -mt-2 flex items-center gap-1.5 px-2 text-xs font-medium text-emerald-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {profile.status}
        </div>
      )}
    </aside>
  );
}
