const express = require("express");
const { v4: uuid } = require("uuid");
const db = require("../db");

const router = express.Router();

function nowISO() {
  return new Date().toISOString();
}

function serializeTodo(row) {
  let company = null;
  let title = null;
  if (row.application_id) {
    const app = db.prepare("SELECT company, title FROM applications WHERE id = ?").get(row.application_id);
    if (app) {
      company = app.company;
      title = app.title;
    }
  }
  return {
    id: row.id,
    applicationId: row.application_id,
    company,
    title,
    text: row.text,
    done: !!row.done,
    dueDate: row.due_date,
    createdAt: row.created_at,
  };
}

// GET /api/todos - all to-dos, soonest due date first (nulls last), done items last
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM todos").all();
  rows.sort((a, b) => {
    if (!!a.done !== !!b.done) return a.done ? 1 : -1;
    if (!a.due_date && !b.due_date) return new Date(b.created_at) - new Date(a.created_at);
    if (!a.due_date) return 1;
    if (!b.due_date) return -1;
    return new Date(a.due_date) - new Date(b.due_date);
  });
  res.json(rows.map(serializeTodo));
});

// POST /api/todos - create a standalone to-do (not tied to an application)
router.post("/", (req, res) => {
  const { text, dueDate, applicationId } = req.body;
  if (!text) return res.status(400).json({ error: "text is required" });

  const id = uuid();
  db.prepare("INSERT INTO todos (id, application_id, text, done, due_date, created_at) VALUES (?, ?, ?, 0, ?, ?)").run(
    id,
    applicationId || null,
    text,
    dueDate || null,
    nowISO()
  );
  res.status(201).json(serializeTodo(db.prepare("SELECT * FROM todos WHERE id = ?").get(id)));
});

// PUT /api/todos/:id - edit text/due date, or toggle done
router.put("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM todos WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Todo not found" });

  const text = req.body.text ?? row.text;
  const dueDate = req.body.dueDate !== undefined ? req.body.dueDate : row.due_date;
  const done = req.body.done !== undefined ? (req.body.done ? 1 : 0) : row.done;

  db.prepare("UPDATE todos SET text=?, due_date=?, done=? WHERE id=?").run(text, dueDate, done, row.id);
  res.json(serializeTodo(db.prepare("SELECT * FROM todos WHERE id = ?").get(row.id)));
});

// DELETE /api/todos/:id
router.delete("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM todos WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Todo not found" });
  db.prepare("DELETE FROM todos WHERE id = ?").run(row.id);
  res.status(204).end();
});

module.exports = router;
