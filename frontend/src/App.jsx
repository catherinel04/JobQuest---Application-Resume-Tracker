import { useCallback, useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import MobileNav from "./components/MobileNav.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Applications from "./pages/Applications.jsx";
import Todos from "./pages/Todos.jsx";
import Resumes from "./pages/Resumes.jsx";
import Profile from "./pages/Profile.jsx";
import { api } from "./lib/api.js";

export default function App() {
  const [profile, setProfile] = useState(null);
  const [counts, setCounts] = useState({ applications: 0, todos: 0 });

  const refreshCounts = useCallback(async () => {
    try {
      const [apps, todos] = await Promise.all([api.listApplications(), api.listTodos()]);
      setCounts({
        applications: apps.length,
        todos: todos.filter((t) => !t.done).length,
      });
    } catch (err) {
      console.error(err);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      setProfile(await api.getProfile());
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    refreshCounts();
    refreshProfile();
  }, [refreshCounts, refreshProfile]);

  return (
    <div className="flex min-h-screen bg-mist">
      <Sidebar counts={counts} profile={profile} />
      <main className="flex-1 min-w-0 pb-20 md:pb-0">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/applications" element={<Applications onDataChange={refreshCounts} />} />
          <Route path="/todos" element={<Todos onDataChange={refreshCounts} />} />
          <Route path="/resumes" element={<Resumes />} />
          <Route
            path="/profile"
            element={<Profile profile={profile} onSaved={refreshProfile} />}
          />
        </Routes>
      </main>
      <MobileNav />
    </div>
  );
}
