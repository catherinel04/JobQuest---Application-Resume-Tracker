const express = require("express");
const multer = require("multer");
const { v4: uuid } = require("uuid");
const db = require("../db");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

function nowISO() {
  return new Date().toISOString();
}

function serializeResume(row) {
  const latestReview = db
    .prepare("SELECT * FROM resume_reviews WHERE resume_id = ? ORDER BY created_at DESC LIMIT 1")
    .get(row.id);
  return {
    id: row.id,
    name: row.name,
    fileName: row.file_name,
    skills: JSON.parse(row.skills || "[]"),
    addedDate: row.added_date,
    createdAt: row.created_at,
    latestReview: latestReview
      ? {
          id: latestReview.id,
          overallScore: latestReview.overall_score,
          scores: JSON.parse(latestReview.scores || "{}"),
          strengths: JSON.parse(latestReview.strengths || "[]"),
          improvements: JSON.parse(latestReview.improvements || "[]"),
          summary: latestReview.summary,
          source: latestReview.source,
          createdAt: latestReview.created_at,
        }
      : null,
  };
}

// GET /api/resumes
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM resumes ORDER BY added_date DESC").all();
  res.json(rows.map(serializeResume));
});

// POST /api/resumes - register a resume (name + skill tags)
router.post("/", (req, res) => {
  const { name, skills, fileName, addedDate } = req.body;
  if (!name) return res.status(400).json({ error: "name is required" });

  const id = uuid();
  db.prepare(
    "INSERT INTO resumes (id, name, file_name, skills, added_date, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, name, fileName || null, JSON.stringify(skills || []), addedDate || nowISO(), nowISO());

  res.status(201).json(serializeResume(db.prepare("SELECT * FROM resumes WHERE id = ?").get(id)));
});

// PUT /api/resumes/:id
router.put("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM resumes WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Resume not found" });

  const name = req.body.name ?? row.name;
  const skills = req.body.skills !== undefined ? JSON.stringify(req.body.skills) : row.skills;
  const fileName = req.body.fileName ?? row.file_name;

  db.prepare("UPDATE resumes SET name=?, skills=?, file_name=? WHERE id=?").run(name, skills, fileName, row.id);
  res.json(serializeResume(db.prepare("SELECT * FROM resumes WHERE id = ?").get(row.id)));
});

// DELETE /api/resumes/:id
router.delete("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM resumes WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Resume not found" });
  db.prepare("DELETE FROM resumes WHERE id = ?").run(row.id);
  res.status(204).end();
});

// ---- AI Resume Reviewer ----
// Accepts either a text field ({ resumeText }) or an uploaded file, plus
// optional target role. If OPENAI_API_KEY is set, sends the resume text to
// OpenAI for real feedback; otherwise returns a deterministic mock review so
// the feature is fully demo-able without an API key. This is a placeholder
// to be built out further later, per the product brief.
router.post("/:id/review", upload.single("file"), async (req, res) => {
  const row = db.prepare("SELECT * FROM resumes WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Resume not found" });

  const targetRole = req.body.targetRole || "";
  let resumeText = req.body.resumeText || "";
  if (req.file) {
    // Best-effort: only plain text extraction here. PDF/DOCX parsing can be
    // added later (e.g. pdf-parse / mammoth) without changing this contract.
    resumeText = req.file.buffer.toString("utf8").slice(0, 12000);
  }

  let review;
  if (process.env.OPENAI_API_KEY) {
    try {
      review = await reviewWithOpenAI(resumeText, targetRole);
    } catch (err) {
      console.error("OpenAI review failed, falling back to mock:", err.message);
      review = mockReview(resumeText, targetRole);
    }
  } else {
    review = mockReview(resumeText, targetRole);
  }

  const id = uuid();
  db.prepare(
    `INSERT INTO resume_reviews
      (id, resume_id, overall_score, scores, strengths, improvements, summary, source, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    row.id,
    review.overallScore,
    JSON.stringify(review.scores),
    JSON.stringify(review.strengths),
    JSON.stringify(review.improvements),
    review.summary,
    review.source,
    nowISO()
  );

  res.status(201).json(serializeResume(db.prepare("SELECT * FROM resumes WHERE id = ?").get(row.id)));
});

async function reviewWithOpenAI(resumeText, targetRole) {
  // Lazy-require so the app still boots if the `openai` package or key is absent.
  const OpenAI = require("openai");
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const prompt = `You are an expert technical resume reviewer. Review the resume below${
    targetRole ? ` for a "${targetRole}" role` : ""
  }. Respond ONLY with minified JSON matching this shape, no markdown fences, no preamble:
{"overallScore": number 0-100, "scores": {"impact": number 0-100, "clarity": number 0-100, "keywords": number 0-100, "formatting": number 0-100}, "strengths": string[3 items], "improvements": string[3 items], "summary": string (2-3 sentences)}

Resume:
"""
${resumeText || "(no resume text provided)"}
"""`;

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.4,
  });

  const raw = completion.choices[0].message.content.trim().replace(/^```json|```$/g, "");
  const parsed = JSON.parse(raw);
  return { ...parsed, source: "openai" };
}

function mockReview(resumeText, targetRole) {
  // Deterministic-ish mock so the UI has something real to render before an
  // OPENAI_API_KEY is configured. Swap `reviewWithOpenAI` in once ready.
  const length = (resumeText || "").length;
  const hasNumbers = /\d/.test(resumeText || "");
  const base = 62 + (length > 500 ? 10 : 0) + (hasNumbers ? 8 : 0);

  return {
    overallScore: Math.min(base, 94),
    scores: {
      impact: hasNumbers ? 78 : 58,
      clarity: 74,
      keywords: targetRole ? 70 : 60,
      formatting: 80,
    },
    strengths: [
      "Clear chronological structure that's easy for recruiters to scan",
      "Relevant technical skills are visible near the top of the document",
      "Consistent formatting across job entries",
    ],
    improvements: [
      hasNumbers
        ? "Push metrics even further — pair each bullet with a business outcome"
        : "Quantify achievements with metrics (%, $, time saved) wherever possible",
      targetRole
        ? `Mirror more keywords from typical "${targetRole}" postings`
        : "Tailor keywords to the specific job description you're applying to",
      "Trim older or less relevant experience to keep the resume to 1-2 pages",
    ],
    summary:
      "This is a placeholder review generated without an OpenAI API key. Add OPENAI_API_KEY to your backend .env to get real, model-generated feedback here instead of this mock response.",
    source: "mock",
  };
}

module.exports = router;
