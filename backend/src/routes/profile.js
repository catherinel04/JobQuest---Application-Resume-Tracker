const express = require("express");
const db = require("../db");

const router = express.Router();

function nowISO() {
  return new Date().toISOString();
}

function ensureProfile() {
  const row = db.prepare("SELECT * FROM profile WHERE id = 1").get();
  if (row) return row;
  db.prepare(
    `INSERT INTO profile (id, name, email, title, location, status, avatar_color, bio, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run("Jane Doe", "jane@example.com", "Frontend Engineer", "Remote", "Actively Looking", "#7C5CFC", "", nowISO());
  return db.prepare("SELECT * FROM profile WHERE id = 1").get();
}

function serializeProfile(row) {
  return {
    name: row.name,
    email: row.email,
    title: row.title,
    location: row.location,
    status: row.status,
    avatarColor: row.avatar_color,
    bio: row.bio,
    updatedAt: row.updated_at,
  };
}

// GET /api/profile
router.get("/", (req, res) => {
  res.json(serializeProfile(ensureProfile()));
});

// PUT /api/profile
router.put("/", (req, res) => {
  const row = ensureProfile();
  const name = req.body.name ?? row.name;
  const email = req.body.email ?? row.email;
  const title = req.body.title ?? row.title;
  const location = req.body.location ?? row.location;
  const status = req.body.status ?? row.status;
  const avatarColor = req.body.avatarColor ?? row.avatar_color;
  const bio = req.body.bio ?? row.bio;

  db.prepare(
    `UPDATE profile SET name=?, email=?, title=?, location=?, status=?, avatar_color=?, bio=?, updated_at=? WHERE id=1`
  ).run(name, email, title, location, status, avatarColor, bio, nowISO());

  res.json(serializeProfile(db.prepare("SELECT * FROM profile WHERE id = 1").get()));
});

module.exports = router;
