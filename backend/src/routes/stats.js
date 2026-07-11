const express = require("express");
const db = require("../db");
const { STATUS_ORDER } = require("../utils/constants");

const router = express.Router();

// GET /api/stats - powers the Dashboard page
router.get("/", (req, res) => {
  const applications = db.prepare("SELECT * FROM applications").all();

  const total = applications.length;
  const byStatus = STATUS_ORDER.reduce((acc, s) => ({ ...acc, [s]: 0 }), {});
  applications.forEach((a) => {
    if (byStatus[a.status] === undefined) byStatus[a.status] = 0;
    byStatus[a.status] += 1;
  });

  const active = applications.filter((a) => !["Offer", "Rejected"].includes(a.status)).length;

  // Applications over time: cumulative count by month, based on created_at
  const byMonth = {};
  applications
    .slice()
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .forEach((a) => {
      const d = new Date(a.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      byMonth[key] = (byMonth[key] || 0) + 1;
    });

  let cumulative = 0;
  const timeline = Object.keys(byMonth)
    .sort()
    .map((month) => {
      cumulative += byMonth[month];
      return { month, count: cumulative };
    });

  // Pipeline funnel: how many applications have ever reached each stage
  const history = db.prepare("SELECT application_id, status FROM status_history").all();
  const reached = STATUS_ORDER.reduce((acc, s) => ({ ...acc, [s]: new Set() }), {});
  history.forEach((h) => {
    if (reached[h.status]) reached[h.status].add(h.application_id);
  });
  // Applied should include everyone (every application starts there)
  applications.forEach((a) => reached.Applied.add(a.id));

  const funnel = STATUS_ORDER.filter((s) => s !== "Rejected").map((s) => ({
    stage: s,
    count: reached[s].size,
  }));

  const todos = db.prepare("SELECT * FROM todos").all();
  const openTodos = todos.filter((t) => !t.done).length;

  res.json({
    total,
    active,
    interviewing: byStatus.Interview || 0,
    offers: byStatus.Offer || 0,
    rejected: byStatus.Rejected || 0,
    byStatus,
    timeline,
    funnel,
    openTodos,
  });
});

module.exports = router;
