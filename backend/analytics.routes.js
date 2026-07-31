const express = require("express");
const db = require("./db");
const { requireAuth } = require("./auth.js");

const router = express.Router();
router.use(requireAuth);

// GET /api/analytics
router.get("/", (req, res) => {
  const perf = db.prepare("SELECT day, value FROM collection_performance ORDER BY id ASC LIMIT 7").all();

  const avgFill = db.prepare("SELECT AVG(fill) AS avg FROM bins").get().avg || 0;
  const attentionCount = db.prepare("SELECT COUNT(*) AS c FROM bins WHERE status = 'attention'").get().c;

  const weeklyTrend = perf.map((p) => ({
    day: p.day,
    fill: Math.min(95, Math.round(avgFill + (p.value % 10) - 5)),
    collections: p.value,
  }));

  res.json({
    metrics: [
      { label: "Avg. fill at collection", value: `${Math.round(avgFill)}%`, delta: "+3.2%", tone: "up" },
      { label: "Avg. collection time", value: "34 min", delta: "-6 min", tone: "up" },
      { label: "Missed pickups", value: String(attentionCount), delta: "-5 vs last week", tone: attentionCount > 5 ? "warn" : "up" },
    ],
    weeklyTrend,
  });
});

module.exports = router;
