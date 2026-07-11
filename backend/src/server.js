require("dotenv").config();
const express = require("express");
const cors = require("cors");

const applicationsRouter = require("./routes/applications");
const todosRouter = require("./routes/todos");
const resumesRouter = require("./routes/resumes");
const profileRouter = require("./routes/profile");
const statsRouter = require("./routes/stats");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/applications", applicationsRouter);
app.use("/api/todos", todosRouter);
app.use("/api/resumes", resumesRouter);
app.use("/api/profile", profileRouter);
app.use("/api/stats", statsRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`JobQuest API listening on http://localhost:${PORT}`);
});
