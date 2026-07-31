const express = require("express");
const db = require("./db");
const { requireAuth } = require("./auth.js");

const router = express.Router();
router.use(requireAuth);

// GET /api/settings — bin thresholds and other key/value config
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT key, value FROM settings").all();
  const result = {};
  for (const r of rows) result[r.key] = r.value;
  res.json(result);
});

// PUT /api/settings — upsert one or more settings
router.put("/", (req, res) => {
  const entries = Object.entries(req.body || {});
  if (entries.length === 0) return res.status(400).json({ error: "No settings provided." });

  const upsert = db.prepare(`
    INSERT INTO settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  for (const [key, value] of entries) upsert.run(key, String(value));

  const rows = db.prepare("SELECT key, value FROM settings").all();
  const result = {};
  for (const r of rows) result[r.key] = r.value;
  res.json(result);
});

module.exports = router;
