const express = require("express");
const { v4: uuid } = require("uuid");
const db = require("../db");
const { colorForStatus } = require("../utils/constants");

const router = express.Router();

function nowISO() {
  return new Date().toISOString();
}

function serializeApplication(row) {
  if (!row) return null;
  const statusHistory = db
    .prepare("SELECT id, status, date FROM status_history WHERE application_id = ? ORDER BY date ASC")
    .all(row.id);
  const rounds = db
    .prepare(
      "SELECT id, name, date, notes, created_at FROM interview_rounds WHERE application_id = ? ORDER BY date ASC, created_at ASC"
    )
    .all(row.id);
  const todos = db
    .prepare(
      "SELECT id, text, done, due_date, created_at FROM todos WHERE application_id = ? ORDER BY (due_date IS NULL), due_date ASC"
    )
    .all(row.id)
    .map((t) => ({ ...t, done: !!t.done }));

  let resume = null;
  if (row.resume_id) {
    resume = db.prepare("SELECT id, name FROM resumes WHERE id = ?").get(row.resume_id) || null;
  }

  return {
    id: row.id,
    company: row.company,
    title: row.title,
    location: row.location,
    salaryMin: row.salary_min,
    salaryMax: row.salary_max,
    jobType: row.job_type,
    jobUrl: row.job_url,
    resumeId: row.resume_id,
    resumeName: resume ? resume.name : null,
    notes: row.notes,
    status: row.status,
    color: row.color,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    statusHistory,
    interviewRounds: rounds,
    todos,
  };
}

function getApplicationOr404(req, res) {
  const row = db.prepare("SELECT * FROM applications WHERE id = ?").get(req.params.id);
  if (!row) {
    res.status(404).json({ error: "Application not found" });
    return null;
  }
  return row;
}

// GET /api/applications - list, with search/filter/sort via query params
router.get("/", (req, res) => {
  const { search, status, location, sort } = req.query;
  let rows = db.prepare("SELECT * FROM applications").all();

  if (search) {
    const q = String(search).toLowerCase();
    rows = rows.filter(
      (r) =>
        r.company.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        (r.location || "").toLowerCase().includes(q)
    );
  }
  if (status && status !== "all") {
    rows = rows.filter((r) => r.status === status);
  }
  if (location && location !== "all") {
    rows = rows.filter((r) => r.location === location);
  }

  const sortKey = sort || "date";
  rows.sort((a, b) => {
    switch (sortKey) {
      case "company":
        return a.company.localeCompare(b.company);
      case "status":
        return a.status.localeCompare(b.status);
      case "salary":
        return (b.salary_max || 0) - (a.salary_max || 0);
      case "date":
      default:
        return new Date(b.created_at) - new Date(a.created_at);
    }
  });

  res.json(rows.map(serializeApplication));
});

// GET /api/applications/locations - distinct locations for filter dropdown
router.get("/meta/locations", (req, res) => {
  const rows = db
    .prepare("SELECT DISTINCT location FROM applications WHERE location IS NOT NULL AND location != ''")
    .all();
  res.json(rows.map((r) => r.location));
});

// POST /api/applications - create new application
router.post("/", (req, res) => {
  const {
    company,
    title,
    location,
    salaryMin,
    salaryMax,
    jobType,
    jobUrl,
    resumeId,
    notes,
    status,
  } = req.body;

  if (!company || !title) {
    return res.status(400).json({ error: "company and title are required" });
  }

  const id = uuid();
  const ts = nowISO();
  const initialStatus = status || "Applied";

  db.prepare(
    `INSERT INTO applications
      (id, company, title, location, salary_min, salary_max, job_type, job_url, resume_id, notes, status, color, created_at, updated_at)
     VALUES (@id, @company, @title, @location, @salaryMin, @salaryMax, @jobType, @jobUrl, @resumeId, @notes, @status, @color, @createdAt, @updatedAt)`
  ).run({
    id,
    company,
    title,
    location: location || null,
    salaryMin: salaryMin ?? null,
    salaryMax: salaryMax ?? null,
    jobType: jobType || "Full-time",
    jobUrl: jobUrl || null,
    resumeId: resumeId || null,
    notes: notes || null,
    status: initialStatus,
    color: colorForStatus(initialStatus),
    createdAt: ts,
    updatedAt: ts,
  });

  db.prepare("INSERT INTO status_history (id, application_id, status, date) VALUES (?, ?, ?, ?)").run(
    uuid(),
    id,
    initialStatus,
    ts
  );

  const row = db.prepare("SELECT * FROM applications WHERE id = ?").get(id);
  res.status(201).json(serializeApplication(row));
});

// GET /api/applications/:id
router.get("/:id", (req, res) => {
  const row = getApplicationOr404(req, res);
  if (!row) return;
  res.json(serializeApplication(row));
});

// PUT /api/applications/:id - edit application details (not status, see /status)
router.put("/:id", (req, res) => {
  const row = getApplicationOr404(req, res);
  if (!row) return;

  const fields = {
    company: req.body.company ?? row.company,
    title: req.body.title ?? row.title,
    location: req.body.location ?? row.location,
    salary_min: req.body.salaryMin ?? row.salary_min,
    salary_max: req.body.salaryMax ?? row.salary_max,
    job_type: req.body.jobType ?? row.job_type,
    job_url: req.body.jobUrl ?? row.job_url,
    resume_id: req.body.resumeId ?? row.resume_id,
    notes: req.body.notes ?? row.notes,
  };

  db.prepare(
    `UPDATE applications SET company=@company, title=@title, location=@location,
     salary_min=@salary_min, salary_max=@salary_max, job_type=@job_type, job_url=@job_url,
     resume_id=@resume_id, notes=@notes, updated_at=@updated_at WHERE id=@id`
  ).run({ ...fields, updated_at: nowISO(), id: row.id });

  const updated = db.prepare("SELECT * FROM applications WHERE id = ?").get(row.id);
  res.json(serializeApplication(updated));
});

// PATCH /api/applications/:id/status - change status, log history entry
router.patch("/:id/status", (req, res) => {
  const row = getApplicationOr404(req, res);
  if (!row) return;
  const { status, date } = req.body;
  if (!status) return res.status(400).json({ error: "status is required" });

  const ts = nowISO();
  db.prepare("UPDATE applications SET status=?, color=?, updated_at=? WHERE id=?").run(
    status,
    colorForStatus(status),
    ts,
    row.id
  );
  db.prepare("INSERT INTO status_history (id, application_id, status, date) VALUES (?, ?, ?, ?)").run(
    uuid(),
    row.id,
    status,
    date || ts
  );

  const updated = db.prepare("SELECT * FROM applications WHERE id = ?").get(row.id);
  res.json(serializeApplication(updated));
});

// DELETE /api/applications/:id
router.delete("/:id", (req, res) => {
  const row = getApplicationOr404(req, res);
  if (!row) return;
  db.prepare("DELETE FROM applications WHERE id = ?").run(row.id);
  res.status(204).end();
});

// ---- Interview rounds ----

router.post("/:id/rounds", (req, res) => {
  const row = getApplicationOr404(req, res);
  if (!row) return;
  const { name, date, notes } = req.body;
  if (!name) return res.status(400).json({ error: "name is required" });

  const id = uuid();
  db.prepare(
    "INSERT INTO interview_rounds (id, application_id, name, date, notes, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, row.id, name, date || null, notes || null, nowISO());

  res.status(201).json(serializeApplication(db.prepare("SELECT * FROM applications WHERE id = ?").get(row.id)));
});

router.put("/:id/rounds/:roundId", (req, res) => {
  const row = getApplicationOr404(req, res);
  if (!row) return;
  const round = db
    .prepare("SELECT * FROM interview_rounds WHERE id = ? AND application_id = ?")
    .get(req.params.roundId, row.id);
  if (!round) return res.status(404).json({ error: "Round not found" });

  const name = req.body.name ?? round.name;
  const date = req.body.date ?? round.date;
  const notes = req.body.notes ?? round.notes;

  db.prepare("UPDATE interview_rounds SET name=?, date=?, notes=? WHERE id=?").run(name, date, notes, round.id);
  res.json(serializeApplication(db.prepare("SELECT * FROM applications WHERE id = ?").get(row.id)));
});

router.delete("/:id/rounds/:roundId", (req, res) => {
  const row = getApplicationOr404(req, res);
  if (!row) return;
  db.prepare("DELETE FROM interview_rounds WHERE id = ? AND application_id = ?").run(req.params.roundId, row.id);
  res.json(serializeApplication(db.prepare("SELECT * FROM applications WHERE id = ?").get(row.id)));
});

// ---- Per-application todos (also visible on the global To-Dos page) ----

router.post("/:id/todos", (req, res) => {
  const row = getApplicationOr404(req, res);
  if (!row) return;
  const { text, dueDate } = req.body;
  if (!text) return res.status(400).json({ error: "text is required" });

  const id = uuid();
  db.prepare("INSERT INTO todos (id, application_id, text, done, due_date, created_at) VALUES (?, ?, ?, 0, ?, ?)").run(
    id,
    row.id,
    text,
    dueDate || null,
    nowISO()
  );
  res.status(201).json(serializeApplication(db.prepare("SELECT * FROM applications WHERE id = ?").get(row.id)));
});

module.exports = router;
