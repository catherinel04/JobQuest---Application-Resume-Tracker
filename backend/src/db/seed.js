const { v4: uuid } = require("uuid");
const db = require("./index");
const { colorForStatus } = require("../utils/constants");

function iso(dateStr) {
  return new Date(dateStr).toISOString();
}

function clearAll() {
  db.exec(`
    DELETE FROM todos;
    DELETE FROM interview_rounds;
    DELETE FROM status_history;
    DELETE FROM applications;
    DELETE FROM resume_reviews;
    DELETE FROM resumes;
    DELETE FROM profile;
  `);
}

function seedProfile() {
  db.prepare(
    `INSERT INTO profile (id, name, email, title, location, status, avatar_color, bio, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    "Jane Doe",
    "jane@example.com",
    "Frontend / Product Engineer",
    "Remote (US)",
    "Actively Looking",
    "#7C5CFC",
    "5 years building design-forward web products. Looking for senior frontend or product engineering roles.",
    iso("2026-07-01")
  );
}

function seedResumes() {
  const resumes = [
    {
      id: uuid(),
      name: "Creative Portfolio v2",
      fileName: "jane-doe-creative-portfolio-v2.pdf",
      skills: ["Figma", "Brand Design", "Design Systems", "Adobe CC", "Prototyping"],
      addedDate: iso("2026-01-05"),
    },
    {
      id: uuid(),
      name: "Frontend Engineer - General",
      fileName: "jane-doe-frontend-general.pdf",
      skills: ["React", "TypeScript", "CSS", "Accessibility", "Testing"],
      addedDate: iso("2026-02-10"),
    },
    {
      id: uuid(),
      name: "UI Engineer - Loom Tailored",
      fileName: "jane-doe-ui-engineer-loom.pdf",
      skills: ["React", "Design Systems", "Motion / Animation", "Video UX"],
      addedDate: iso("2026-06-01"),
    },
  ];
  resumes.forEach((r) => {
    db.prepare(
      "INSERT INTO resumes (id, name, file_name, skills, added_date, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(r.id, r.name, r.fileName, JSON.stringify(r.skills), r.addedDate, r.addedDate);
  });
  return resumes;
}

function addApp(app) {
  const id = uuid();
  const createdAt = iso(app.appliedDate);
  db.prepare(
    `INSERT INTO applications
      (id, company, title, location, salary_min, salary_max, job_type, job_url, resume_id, notes, status, color, created_at, updated_at)
     VALUES (@id, @company, @title, @location, @salaryMin, @salaryMax, @jobType, @jobUrl, @resumeId, @notes, @status, @color, @createdAt, @updatedAt)`
  ).run({
    id,
    company: app.company,
    title: app.title,
    location: app.location,
    salaryMin: app.salaryMin || null,
    salaryMax: app.salaryMax || null,
    jobType: app.jobType || "Full-time · Remote",
    jobUrl: app.jobUrl || null,
    resumeId: app.resumeId || null,
    notes: app.notes || null,
    status: app.status,
    color: colorForStatus(app.status),
    createdAt,
    updatedAt: iso(app.updatedDate || app.appliedDate),
  });

  // status history
  db.prepare("INSERT INTO status_history (id, application_id, status, date) VALUES (?, ?, 'Applied', ?)").run(
    uuid(),
    id,
    createdAt
  );
  (app.history || []).forEach((h) => {
    db.prepare("INSERT INTO status_history (id, application_id, status, date) VALUES (?, ?, ?, ?)").run(
      uuid(),
      id,
      h.status,
      iso(h.date)
    );
  });

  (app.rounds || []).forEach((r) => {
    db.prepare(
      "INSERT INTO interview_rounds (id, application_id, name, date, notes, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(uuid(), id, r.name, iso(r.date), r.notes || null, iso(r.date));
  });

  (app.todos || []).forEach((t) => {
    db.prepare("INSERT INTO todos (id, application_id, text, done, due_date, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
      uuid(),
      id,
      t.text,
      t.done ? 1 : 0,
      t.dueDate ? iso(t.dueDate) : null,
      createdAt
    );
  });

  return id;
}

function seedApplications(resumes) {
  const [portfolio, general, loomTailored] = resumes;

  addApp({
    company: "Arc Browser",
    title: "Brand Designer",
    location: "New York, NY",
    salaryMin: 95000,
    salaryMax: 115000,
    jobType: "Full-time · Remote",
    resumeId: portfolio.id,
    notes: "Incredibly interesting product. Reach out to their team directly.",
    appliedDate: "2026-01-21",
    status: "Interview",
    history: [{ status: "Interview", date: "2026-07-10" }],
    rounds: [{ name: "Recruiter Screen", date: "2026-07-14", notes: "30 min call with Priya (People team)." }],
    todos: [{ text: "Prep portfolio walkthrough for recruiter screen", dueDate: "2026-07-13" }],
  });

  addApp({
    company: "Loom",
    title: "UI Engineer",
    location: "Austin, TX",
    salaryMin: 115000,
    salaryMax: 135000,
    resumeId: loomTailored.id,
    appliedDate: "2026-01-19",
    status: "Applied",
    todos: [{ text: "Follow up if no response by end of week", dueDate: "2026-07-17" }],
  });

  addApp({
    company: "Linear",
    title: "Frontend Engineer",
    location: "Remote",
    salaryMin: 120000,
    salaryMax: 145000,
    resumeId: general.id,
    appliedDate: "2026-01-17",
    status: "Applied",
  });

  addApp({
    company: "Notion",
    title: "Product Designer",
    location: "San Francisco, CA",
    salaryMin: 110000,
    salaryMax: 130000,
    resumeId: portfolio.id,
    appliedDate: "2026-01-12",
    status: "Screening",
    history: [{ status: "Screening", date: "2026-01-20" }],
    todos: [{ text: "Send portfolio PDF to hiring manager", dueDate: "2026-07-12" }],
  });

  addApp({
    company: "Figma",
    title: "Frontend Engineer",
    location: "Remote",
    salaryMin: 130000,
    salaryMax: 150000,
    resumeId: general.id,
    appliedDate: "2026-01-08",
    status: "Applied",
  });

  addApp({
    company: "Ramp",
    title: "Senior Product Engineer",
    location: "New York, NY",
    salaryMin: 150000,
    salaryMax: 175000,
    resumeId: general.id,
    appliedDate: "2026-01-05",
    status: "Rejected",
    history: [{ status: "Screening", date: "2026-01-14" }, { status: "Rejected", date: "2026-01-28" }],
    notes: "Went with an internal candidate. Ask for feedback next time.",
  });

  addApp({
    company: "Vercel",
    title: "Design Engineer",
    location: "Remote",
    salaryMin: 140000,
    salaryMax: 160000,
    resumeId: loomTailored.id,
    appliedDate: "2025-12-28",
    status: "Offer",
    history: [
      { status: "Screening", date: "2026-01-05" },
      { status: "Interview", date: "2026-01-15" },
      { status: "Offer", date: "2026-02-02" },
    ],
    rounds: [
      { name: "Recruiter Screen", date: "2026-01-05", notes: "Great culture fit conversation." },
      { name: "Technical Interview", date: "2026-01-15", notes: "Live build w/ React + Tailwind. Went well." },
      { name: "Final / Team Interview", date: "2026-01-25", notes: "Met the design + eng team." },
    ],
    todos: [{ text: "Decide on offer by Friday", dueDate: "2026-07-11" }],
  });

  addApp({
    company: "Stripe",
    title: "Frontend Platform Engineer",
    location: "Remote",
    salaryMin: 145000,
    salaryMax: 165000,
    resumeId: general.id,
    appliedDate: "2025-12-23",
    status: "Applied",
  });
}

function seedStandaloneTodos() {
  const standalone = [
    { text: "Update LinkedIn headline with new title", dueDate: "2026-07-11" },
    { text: "Ask former manager for a reference letter", dueDate: "2026-07-15" },
    { text: "Research salary bands for Bay Area vs Remote", dueDate: "2026-07-20" },
    { text: "Clean up GitHub pinned repos", dueDate: null, done: true },
  ];
  standalone.forEach((t) => {
    db.prepare("INSERT INTO todos (id, application_id, text, done, due_date, created_at) VALUES (?, NULL, ?, ?, ?, ?)").run(
      uuid(),
      t.text,
      t.done ? 1 : 0,
      t.dueDate ? iso(t.dueDate) : null,
      iso("2026-07-01")
    );
  });
}

clearAll();
seedProfile();
const resumes = seedResumes();
seedApplications(resumes);
seedStandaloneTodos();

console.log("Seed complete.");
