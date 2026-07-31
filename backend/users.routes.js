const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("./db");
const { requireAuth, requireAdmin } = require("./auth.js");

const router = express.Router();
router.use(requireAuth);
const ROLES = db.ROLES;

// GET /api/users — team list
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT id, name, email, role FROM users ORDER BY id ASC").all();
  res.json(rows);
});

// POST /api/users/invite — admin-only. Adds a team member with a temporary password.
router.post("/invite", requireAdmin, (req, res) => {
  const { name, email, role } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: "name and email are required." });

  const finalRole = ROLES.includes(role) ? role : "Driver";

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase());
  if (existing) return res.status(409).json({ error: "A user with that email already exists." });

  const tempPassword = Math.random().toString(36).slice(-10);
  const passwordHash = bcrypt.hashSync(tempPassword, 10);

  const result = db
    .prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)")
    .run(name, email.toLowerCase(), passwordHash, finalRole);

  res.status(201).json({
    id: result.lastInsertRowid,
    name,
    email: email.toLowerCase(),
    role: finalRole,
    tempPassword, // returned once so the admin can share it; not stored in plain text
  });
});

module.exports = router;