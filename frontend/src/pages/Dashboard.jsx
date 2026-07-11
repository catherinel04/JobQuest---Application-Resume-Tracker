import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Mail, Briefcase, Sparkles, Trophy } from "lucide-react";
import { api } from "../lib/api.js";
import { formatDate, formatSalary, statusStyle } from "../lib/constants";
import { Link } from "react-router-dom";

const FUNNEL_COLORS = ["#7C5CFC", "#5B8DEF", "#D6478A", "#22B07D"];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: "Good morning", emoji: "☀️" };
  if (h < 18) return { text: "Good afternoon", emoji: "🌤️" };
  return { text: "Good evening", emoji: "🌙" };
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [profile, setProfile] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    (async () => {
      const [s, p, apps] = await Promise.all([api.getStats(), api.getProfile(), api.listApplications({ sort: "date" })]);
      setStats(s);
      setProfile(p);
      setRecent(apps.slice(0, 4));
    })();
  }, []);

  const g = greeting();
  const firstName = (profile?.name || "there").split(" ")[0];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 sm:px-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">
        {g.text}, {firstName}! <span className="ml-1">{g.emoji}</span>
      </h1>
      <p className="mt-1 text-ink/50">Here's where your job search stands.</p>

      <div className="relative mt-6 overflow-hidden rounded-3xl bg-jq-gradient p-7 text-white shadow-card">
        <Mail size={130} className="pointer-events-none absolute -right-4 -top-4 opacity-15" />
        <p className="font-display text-5xl font-extrabold">{stats?.total ?? "—"}</p>
        <p className="mt-1 text-lg font-bold">applications submitted</p>
        <p className="mt-1 text-sm text-white/80">
          {stats?.active ?? 0} active · {stats?.interviewing ?? 0} interview
          {stats?.interviewing === 1 ? "" : "s"} · {stats?.offers ?? 0} offer{stats?.offers === 1 ? "" : "s"}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatChip icon={Briefcase} label="Open to-dos" value={stats?.openTodos ?? 0} />
        <StatChip icon={Sparkles} label="In interviews" value={stats?.interviewing ?? 0} />
        <StatChip icon={Trophy} label="Offers" value={stats?.offers ?? 0} />
        <StatChip icon={Mail} label="Rejected" value={stats?.rejected ?? 0} />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-ink">Applications Over Time</h2>
          <p className="text-xs text-ink/40">Cumulative submissions</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.timeline || []} margin={{ left: -20, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#EDEBFB" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#8B8698" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#8B8698" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #EDEBFB", fontSize: 13 }}
                  labelStyle={{ fontWeight: 600 }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#7C5CFC"
                  strokeWidth={3}
                  dot={{ r: 5, fill: "#7C5CFC" }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-ink">Application Pipeline</h2>
          <p className="text-xs text-ink/40">How apps progress through stages</p>
          <div className="mt-5 flex flex-col items-center gap-0.5">
            {(stats?.funnel || []).map((f, i) => {
              const max = stats.funnel[0]?.count || 1;
              const widthPct = 30 + (f.count / max) * 70;
              return (
                <div key={f.stage} className="flex w-full items-center gap-3">
                  <div
                    className="h-11 shrink-0"
                    style={{
                      width: `${widthPct}%`,
                      marginLeft: `${(100 - widthPct) / 2}%`,
                      background: FUNNEL_COLORS[i % FUNNEL_COLORS.length],
                      clipPath:
                        i === (stats.funnel.length - 1)
                          ? "polygon(15% 0, 85% 0, 50% 100%)"
                          : "polygon(0 0, 100% 0, 88% 100%, 12% 100%)",
                    }}
                  />
                  <span className="whitespace-nowrap text-sm font-semibold text-ink/70">
                    {f.stage} <span className="text-ink/35">({f.count})</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-black/5 bg-white p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">Recent Applications</h2>
          <Link to="/applications" className="text-sm font-semibold text-violet-600 hover:text-violet-700">
            See all →
          </Link>
        </div>
        <div className="divide-y divide-black/5">
          {recent.map((app) => {
            const style = statusStyle(app.status);
            return (
              <div key={app.id} className="flex items-center gap-4 py-3.5">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: style.solid }}
                >
                  {app.company[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{app.title}</p>
                  <p className="truncate text-sm text-ink/45">
                    {app.company} · {app.location}
                  </p>
                </div>
                <span className="hidden text-sm font-semibold text-emerald-700 sm:block">
                  {formatSalary(app.salaryMin, app.salaryMax)}
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${style.bg} ${style.text}`}>
                  {app.status}
                </span>
                <span className="hidden w-20 shrink-0 text-right text-xs text-ink/40 sm:block">
                  {formatDate(app.createdAt)}
                </span>
              </div>
            );
          })}
          {recent.length === 0 && <p className="py-6 text-center text-sm text-ink/40">No applications yet.</p>}
        </div>
      </div>
    </div>
  );
}

function StatChip({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-card">
      <div className="flex items-center gap-2 text-ink/40">
        <Icon size={15} />
        <span className="text-xs font-semibold">{label}</span>
      </div>
      <p className="mt-1.5 font-display text-2xl font-extrabold text-ink">{value}</p>
    </div>
  );
}
