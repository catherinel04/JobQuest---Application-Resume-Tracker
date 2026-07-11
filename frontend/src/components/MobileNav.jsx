import { NavLink } from "react-router-dom";
import { LayoutGrid, Briefcase, CheckSquare, FileText, User } from "lucide-react";

const NAV = [
  { to: "/", label: "Home", icon: LayoutGrid, end: true },
  { to: "/applications", label: "Apps", icon: Briefcase },
  { to: "/todos", label: "To-Dos", icon: CheckSquare },
  { to: "/resumes", label: "Resumes", icon: FileText },
  { to: "/profile", label: "Profile", icon: User },
];

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 flex items-stretch border-t border-black/5 bg-white/95 backdrop-blur-sm pb-[env(safe-area-inset-bottom)]">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${
              isActive ? "text-violet-600" : "text-ink/40"
            }`
          }
        >
          <Icon size={20} strokeWidth={2.25} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
