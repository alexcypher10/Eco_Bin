const express = require("express");
const db = require("./db");
const { requireAuth } = require("./auth.js");

const router = express.Router();
router.use(requireAuth);

// GET /api/bins?search=&zone=&status=
router.get("/", (req, res) => {
  const { search = "", zone = "", status = "" } = req.query;

  let sql = "SELECT * FROM bins WHERE 1=1";
  const params = [];

  if (search) {
    sql += " AND (id LIKE ? OR location LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }
  if (zone && zone !== "All zones") {
    sql += " AND zone = ?";
    params.push(zone);
  }
  if (status && status !== "All statuses") {
    sql += " AND status = ?";
    params.push(status);
  }
  sql += " ORDER BY updated_at DESC";

  const rows = db.prepare(sql).all(...params);
  res.json(rows.map(toBinDto));
});

// GET /api/bins/:id
router.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM bins WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Bin not found." });
  res.json(toBinDto(row));
});

// GET /api/bins/:id/events
router.get("/:id/events", (req, res) => {
  const bin = db.prepare("SELECT id FROM bins WHERE id = ?").get(req.params.id);
  if (!bin) return res.status(404).json({ error: "Bin not found." });

  const events = db
    .prepare("SELECT title, created_at FROM bin_events WHERE bin_id = ? ORDER BY created_at DESC")
    .all(req.params.id);
  res.json(events);
});

// POST /api/bins  — register a new smart bin
router.post("/", (req, res) => {
  const { id, location, zone, fill = 0, status = "normal", battery = 100, signal = "Strong" } = req.body || {};

  if (!id || !location || !zone) {
    return res.status(400).json({ error: "id, location and zone are required." });
  }

  const existing = db.prepare("SELECT id FROM bins WHERE id = ?").get(id);
  if (existing) return res.status(409).json({ error: `Bin ${id} already exists.` });

  db.prepare(`
    INSERT INTO bins (id, location, zone, fill, status, battery, signal, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `).run(id, location, zone, fill, status, battery, signal);

  db.prepare("INSERT INTO bin_events (bin_id, title) VALUES (?, ?)").run(id, "Bin registered in the network");

  const row = db.prepare("SELECT * FROM bins WHERE id = ?").get(id);
  res.status(201).json(toBinDto(row));
});

// PATCH /api/bins/:id — e.g. simulated sensor update, or mark collected
router.patch("/:id", (req, res) => {
  const bin = db.prepare("SELECT * FROM bins WHERE id = ?").get(req.params.id);
  if (!bin) return res.status(404).json({ error: "Bin not found." });

  const fields = ["location", "zone", "fill", "status", "battery", "signal"];
  const updates = [];
  const params = [];

  for (const f of fields) {
    if (req.body && req.body[f] !== undefined) {
      updates.push(`${f} = ?`);
      params.push(req.body[f]);
    }
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: "No valid fields provided to update." });
  }

  updates.push("updated_at = datetime('now')");
  params.push(req.params.id);

  db.prepare(`UPDATE bins SET ${updates.join(", ")} WHERE id = ?`).run(...params);

  if (req.body.status && req.body.status !== bin.status) {
    db.prepare("INSERT INTO bin_events (bin_id, title) VALUES (?, ?)").run(
      req.params.id,
      `Status changed to "${req.body.status}"`
    );
  }
  if (req.body.markCollected) {
    db.prepare("UPDATE bins SET fill = 0, last_collection = datetime('now') WHERE id = ?").run(req.params.id);
    db.prepare("INSERT INTO bin_events (bin_id, title) VALUES (?, ?)").run(req.params.id, "Bin emptied by collection crew");
  }

  const row = db.prepare("SELECT * FROM bins WHERE id = ?").get(req.params.id);
  res.json(toBinDto(row));
});

function toBinDto(row) {
  return {
    id: row.id,
    location: row.location,
    zone: row.zone,
    fill: row.fill,
    status: row.status,
    battery: row.battery,
    signal: row.signal,
    lastCollection: row.last_collection || "—",
    updated: row.updated_at,
  };
}

module.exports = router;
