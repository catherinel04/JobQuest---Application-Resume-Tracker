export const STATUS_ORDER = ["Applied", "Screening", "Interview", "Offer", "Rejected"];

export const STATUS_STYLES = {
  Applied: { text: "text-[#3D6FE0]", bg: "bg-[#E7EEFD]", dot: "bg-[#5B8DEF]", solid: "#5B8DEF" },
  Screening: { text: "text-[#6A46EE]", bg: "bg-[#EEE9FE]", dot: "bg-[#7C5CFC]", solid: "#7C5CFC" },
  Interview: { text: "text-[#B93876]", bg: "bg-[#FBE6F1]", dot: "bg-[#D6478A]", solid: "#D6478A" },
  Offer: { text: "text-[#178A5E]", bg: "bg-[#E2F6EC]", dot: "bg-[#22B07D]", solid: "#22B07D" },
  Rejected: { text: "text-[#5B6472]", bg: "bg-[#EEF1F4]", dot: "bg-[#94A3B8]", solid: "#94A3B8" },
};

export function statusStyle(status) {
  return STATUS_STYLES[status] || STATUS_STYLES.Applied;
}

export function formatSalary(min, max) {
  const fmt = (n) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  if (max) return `Up to ${fmt(max)}`;
  return "Not specified";
}

export function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatDateShort(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const now = new Date();
  const due = new Date(dateStr);
  const ms = due.setHours(0, 0, 0, 0) - now.setHours(0, 0, 0, 0);
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function relativeDue(dateStr) {
  const days = daysUntil(dateStr);
  if (days === null) return "No due date";
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days}d`;
}
