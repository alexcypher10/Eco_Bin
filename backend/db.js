/* =========================================================
   EcoBin — Database layer
   Uses Node's built-in node:sqlite (requires Node >= 22.5).
   Creates the schema on first run and seeds demo data so the
   API is usable immediately after `npm install && npm start`.
   ========================================================= */

const { DatabaseSync } = require("node:sqlite");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");

const DB_PATH = process.env.DB_PATH || "./data/ecobin.db";
const resolvedPath = path.resolve(process.cwd(), DB_PATH);

fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

const db = new DatabaseSync(resolvedPath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Administrator',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bins (
  id TEXT PRIMARY KEY,
  location TEXT NOT NULL,
  zone TEXT NOT NULL,
  fill INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'normal',
  battery INTEGER NOT NULL DEFAULT 100,
  signal TEXT NOT NULL DEFAULT 'Strong',
  last_collection TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bin_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bin_id TEXT NOT NULL REFERENCES bins(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS routes (
  id TEXT PRIMARY KEY,
  truck_id TEXT NOT NULL,
  driver TEXT NOT NULL,
  zone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Scheduled',
  eta TEXT,
  label TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS route_stops (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  route_id TEXT NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  bin_id TEXT NOT NULL REFERENCES bins(id) ON DELETE CASCADE,
  seq INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  sub TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'doc',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS collection_performance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day TEXT NOT NULL,
  value INTEGER NOT NULL,
  recorded_on TEXT NOT NULL DEFAULT (date('now'))
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

db.exec(SCHEMA);

function seedIfEmpty() {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM bins").get();
  if (count > 0) return; // already seeded

  const insertUser = db.prepare(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)"
  );
  insertUser.run(
    "Admin User",
    "admin@ecobin.io",
    bcrypt.hashSync("EcoBin123!", 10),
    "Administrator"
  );

  const insertBin = db.prepare(`
    INSERT INTO bins (id, location, zone, fill, status, battery, signal, last_collection, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  const bins = [
    ["EB-1042", "Central Market", "Zone A — Central", 82, "nearly", 74, "Strong", "Yesterday, 6:40 PM"],
    ["EB-1087", "Riverside Zone", "Zone C — Riverside", 46, "normal", 91, "Strong", "Mon, 8:10 AM"],
    ["EB-1124", "University Road", "Zone D — University", 91, "attention", 22, "Weak", "Sat, 7:55 AM"],
    ["EB-1169", "City Centre", "Zone A — Central", 28, "normal", 88, "Strong", "Sun, 9:20 AM"],
    ["EB-1203", "Industrial Area", "Zone E — Industrial", 67, "normal", 63, "Moderate", "Fri, 3:15 PM"],
    ["EB-1238", "New Layout", "Zone B — Campus", 74, "scheduled", 79, "Strong", "Thu, 11:05 AM"],
    ["EB-1260", "Market Square", "Zone F — Market", 95, "attention", 18, "Weak", "Wed, 2:30 PM"],
    ["EB-1301", "Harbor Front", "Zone C — Riverside", 53, "normal", 85, "Strong", "Tue, 10:00 AM"],
  ];
  for (const b of bins) insertBin.run(...b);

  const insertEvent = db.prepare(
    "INSERT INTO bin_events (bin_id, title, created_at) VALUES (?, ?, datetime('now', ?))"
  );
  for (const [id] of bins) {
    insertEvent.run(id, "Bin registered in the network", "-90 days");
    insertEvent.run(id, "Bin emptied by collection crew", "-1 days");
    insertEvent.run(id, "Battery check completed", "-1 hours");
  }

  const insertRoute = db.prepare(`
    INSERT INTO routes (id, truck_id, driver, zone, status, eta, label)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const routes = [
    ["RT-201", "Truck 04", "M. Alvarez", "Zone A — Central", "In progress", "24 min", "ETA to next stop"],
    ["RT-202", "Truck 07", "S. Okafor", "Zone D — University", "Dispatched", "9 min", "ETA to bin"],
    ["RT-203", "Truck 02", "J. Lindqvist", "Zone F — Market", "Scheduled", "3:30 PM", "Departure"],
    ["RT-204", "Truck 09", "R. Chen", "Zone B — Campus", "Completed", "Done", "Finished 11:40 AM"],
  ];
  for (const r of routes) insertRoute.run(...r);

  const insertStop = db.prepare(
    "INSERT INTO route_stops (route_id, bin_id, seq) VALUES (?, ?, ?)"
  );
  const stopMap = {
    "RT-201": ["EB-1042", "EB-1169", "EB-1301"],
    "RT-202": ["EB-1124"],
    "RT-203": ["EB-1260", "EB-1087"],
    "RT-204": ["EB-1238"],
  };
  for (const [routeId, binIds] of Object.entries(stopMap)) {
    binIds.forEach((binId, i) => insertStop.run(routeId, binId, i));
  }

  const insertReport = db.prepare(
    "INSERT INTO reports (title, sub, icon) VALUES (?, ?, ?)"
  );
  const reports = [
    ["Weekly collection summary", "Jul 21 – Jul 27 · PDF", "doc"],
    ["Zone efficiency report", "June 2026 · XLSX", "chart"],
    ["Sensor health audit", "14 bins flagged · PDF", "alert"],
    ["Monthly sustainability report", "June 2026 · PDF", "leaf"],
  ];
  for (const r of reports) insertReport.run(...r);

  const insertPerf = db.prepare(
    "INSERT INTO collection_performance (day, value) VALUES (?, ?)"
  );
  const perf = [
    ["Mon", 28], ["Tue", 46], ["Wed", 38], ["Thu", 58], ["Fri", 50], ["Sat", 64], ["Sun", 74],
  ];
  for (const p of perf) insertPerf.run(...p);

  const insertSetting = db.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?)"
  );
  insertSetting.run("nearly_full_threshold", "75");
  insertSetting.run("attention_threshold", "90");
  insertSetting.run("low_battery_threshold", "20");
  insertSetting.run("sensor_offline_hours", "6");

  console.log("Seeded EcoBin database with demo data.");
  console.log("Demo login → email: admin@ecobin.io  password: EcoBin123!");
}

seedIfEmpty();

module.exports = db;
