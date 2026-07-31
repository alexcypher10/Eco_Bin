require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./auth.routes");
const dashboardRoutes = require("./dashboard.routes");
const binsRoutes = require("./bins.routes");
const collectionsRoutes = require("./collections.routes");
const analyticsRoutes = require("./analytics.routes");
const reportsRoutes = require("./reports.routes");
const usersRoutes = require("./users.routes");
const settingsRoutes = require("./settings.routes");

if (!process.env.JWT_SECRET) {
  console.error("Missing JWT_SECRET. Copy .env.example to .env and set a secret before starting.");
  process.exit(1);
}

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
    credentials: true,
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true, service: "ecobin-api" }));

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/bins", binsRoutes);
app.use("/api/routes", collectionsRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/settings", settingsRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found." }));

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`EcoBin API listening on http://localhost:${PORT}`);
});
