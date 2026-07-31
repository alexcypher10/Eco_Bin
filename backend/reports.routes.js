const express = require("express");
const db = require("./db");
const { requireAuth } = require("./auth.js");

const router = express.Router();
router.use(requireAuth);

// GET /api/reports
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT title, sub, icon FROM reports ORDER BY created_at DESC").all();
  res.json(rows);
});

// POST /api/reports — generate/register a new report entry
router.post("/", (req, res) => {
  const { title, sub, icon = "doc" } = req.body || {};
  if (!title || !sub) return res.status(400).json({ error: "title and sub are required." });

  db.prepare("INSERT INTO reports (title, sub, icon) VALUES (?, ?, ?)").run(title, sub, icon);
  res.status(201).json({ title, sub, icon });
});

module.exports = router;
