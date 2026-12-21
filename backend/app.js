require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bookRoutes = require("./routes/books");
const errorHandler = require("./middleware/errorHandler");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/booktracker";
const CLIENT_URL = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((s) => s.trim());

// One shared connection (works for a normal server and for Vercel serverless)
let conn = null;
function connectDB() {
  if (!conn) conn = mongoose.connect(MONGO_URI).catch((err) => { conn = null; throw err; });
  return conn;
}

const app = express();
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", db: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

// Make sure the database is connected before any book route runs
app.use("/api/books", async (_req, _res, next) => { await connectDB(); next(); }, bookRoutes);
app.use("/api", (_req, res) => res.status(404).json({ message: "Route not found" }));

// When running as one server (local/Render), also serve the built React app
const dist = path.join(__dirname, "../frontend/dist");
if (!process.env.VERCEL && fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("/{*splat}", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.use(errorHandler);

module.exports = app;
module.exports.connectDB = connectDB;
