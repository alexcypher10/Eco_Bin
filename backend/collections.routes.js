const express = require("express");
const db = require("./db");
const { requireAuth } = require("./auth.js");

const router = express.Router();
router.use(requireAuth);

// GET /api/routes
router.get("/", (req, res) => {
  const routes = db.prepare("SELECT * FROM routes ORDER BY created_at DESC").all();

  const stopsStmt = db.prepare(
    "SELECT bin_id FROM route_stops WHERE route_id = ? ORDER BY seq ASC"
  );

  const result = routes.map((r) => ({
    id: r.id,
    truckId: r.truck_id,
    driver: r.driver,
    zone: r.zone,
    status: r.status,
    eta: r.eta,
    label: r.label,
    stops: stopsStmt.all(r.id).map((s) => s.bin_id),
  }));

  res.json(result);
});

// POST /api/routes — create a new route with an ordered list of bin stops
router.post("/", (req, res) => {
  const { id, truckId, driver, zone, status = "Scheduled", eta, label, stops = [] } = req.body || {};

  if (!id || !truckId || !driver || !zone) {
    return res.status(400).json({ error: "id, truckId, driver and zone are required." });
  }

  const existing = db.prepare("SELECT id FROM routes WHERE id = ?").get(id);
  if (existing) return res.status(409).json({ error: `Route ${id} already exists.` });

  db.prepare(`
    INSERT INTO routes (id, truck_id, driver, zone, status, eta, label)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, truckId, driver, zone, status, eta || null, label || null);

  const insertStop = db.prepare("INSERT INTO route_stops (route_id, bin_id, seq) VALUES (?, ?, ?)");
  stops.forEach((binId, i) => insertStop.run(id, binId, i));

  res.status(201).json({ id, truckId, driver, zone, status, eta, label, stops });
});

// PATCH /api/routes/:id — update status/eta
router.patch("/:id", (req, res) => {
  const route = db.prepare("SELECT * FROM routes WHERE id = ?").get(req.params.id);
  if (!route) return res.status(404).json({ error: "Route not found." });

  const fields = ["status", "eta", "label"];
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

  params.push(req.params.id);
  db.prepare(`UPDATE routes SET ${updates.join(", ")} WHERE id = ?`).run(...params);

  const row = db.prepare("SELECT * FROM routes WHERE id = ?").get(req.params.id);
  res.json(row);
});

module.exports = router;
