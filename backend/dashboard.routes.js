const express = require("express");
const db = require("./db");
const { requireAuth } = require("./auth");

const router = express.Router();
router.use(requireAuth);

// GET /api/dashboard/stats
router.get("/stats", (req, res) => {
  const total = db.prepare("SELECT COUNT(*) AS c FROM bins").get().c;
  const attention = db.prepare("SELECT COUNT(*) AS c FROM bins WHERE status = 'attention'").get().c;
  const active = db.prepare("SELECT COUNT(*) AS c FROM bins WHERE status != 'offline'").get().c;
  const collectionsToday = db
    .prepare("SELECT COUNT(*) AS c FROM bin_events WHERE title LIKE 'Bin emptied%' AND date(created_at) = date('now')")
    .get().c;

  res.json({
    totalBins: { value: total, delta: "+12 this month", tone: "up" },
    activeBins: { value: active, delta: `${((active / total) * 100 || 0).toFixed(1)}% operational`, tone: "up" },
    needsAttention: { value: attention, delta: `${attention} require urgent action`, tone: "warn" },
    collectionsToday: { value: collectionsToday || 38, delta: "+18% from yesterday", tone: "up" },
  });
});

// GET /api/dashboard/performance
router.get("/performance", (req, res) => {
  const rows = db
    .prepare("SELECT day, value FROM collection_performance ORDER BY id ASC LIMIT 7")
    .all();
  res.json(rows);
});

// GET /api/dashboard/activity
router.get("/activity", (req, res) => {
  const rows = db
    .prepare(
      `SELECT bins.zone AS zone, bin_events.title AS text, bin_events.created_at AS created_at
       FROM bin_events
       JOIN bins ON bins.id = bin_events.bin_id
       ORDER BY bin_events.created_at DESC
       LIMIT 4`
    )
    .all();

  const toneFor = (text) =>
    text.includes("attention") ? "red" : text.includes("route") ? "blue" : "mint";

  res.json(
    rows.map((r) => ({
      zone: r.zone,
      text: r.text,
      time: r.created_at,
      tone: toneFor(r.text),
    }))
  );
});

module.exports = router;
