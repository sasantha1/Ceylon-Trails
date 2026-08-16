const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 4000;

const DATA_DIR = path.join(__dirname, "data");
const DESTINATIONS_FILE = path.join(DATA_DIR, "destinations.json");
const TOURS_FILE = path.join(DATA_DIR, "tours.json");
const CONTACTS_FILE = path.join(DATA_DIR, "contacts.json");
const SUBSCRIBERS_FILE = path.join(DATA_DIR, "subscribers.json");
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");

app.use(cors());
app.use(express.json());
app.use(express.static(FRONTEND_DIR));

// ---------- helpers ----------
function readJSON(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, "utf-8");
    return raw.trim() ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error(`Failed to read ${filePath}:`, err.message);
    return fallback;
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ---------- destinations ----------
app.get("/api/destinations", (req, res) => {
  const destinations = readJSON(DESTINATIONS_FILE, []);
  const { region, search } = req.query;

  let result = destinations;

  if (region) {
    result = result.filter(
      (d) => d.region.toLowerCase() === String(region).toLowerCase()
    );
  }

  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.shortDescription.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q)
    );
  }

  res.json({ count: result.length, results: result });
});

app.get("/api/destinations/:id", (req, res) => {
  const destinations = readJSON(DESTINATIONS_FILE, []);
  const destination = destinations.find((d) => d.id === req.params.id);
  if (!destination) {
    return res.status(404).json({ error: "Destination not found" });
  }
  res.json(destination);
});

app.get("/api/regions", (req, res) => {
  const destinations = readJSON(DESTINATIONS_FILE, []);
  const regions = [...new Set(destinations.map((d) => d.region))];
  res.json({ regions });
});

// ---------- tours ----------
app.get("/api/tours", (req, res) => {
  const tours = readJSON(TOURS_FILE, []);
  const { maxDays, difficulty } = req.query;

  let result = tours;

  if (maxDays) {
    result = result.filter((t) => t.durationDays <= Number(maxDays));
  }

  if (difficulty) {
    result = result.filter(
      (t) => t.difficulty.toLowerCase() === String(difficulty).toLowerCase()
    );
  }

  res.json({ count: result.length, results: result });
});

app.get("/api/tours/:id", (req, res) => {
  const tours = readJSON(TOURS_FILE, []);
  const tour = tours.find((t) => t.id === req.params.id);
  if (!tour) {
    return res.status(404).json({ error: "Tour not found" });
  }

  const destinations = readJSON(DESTINATIONS_FILE, []);
  const enriched = {
    ...tour,
    destinationDetails: tour.destinations
      .map((id) => destinations.find((d) => d.id === id))
      .filter(Boolean),
  };

  res.json(enriched);
});

// ---------- contact ----------
app.post("/api/contact", (req, res) => {
  const { name, email, message, tourInterest } = req.body || {};

  if (!name || !email || !message) {
    return res
      .status(400)
      .json({ error: "name, email and message are required" });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Please provide a valid email address" });
  }

  const contacts = readJSON(CONTACTS_FILE, []);
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name,
    email,
    message,
    tourInterest: tourInterest || null,
    submittedAt: new Date().toISOString(),
  };
  contacts.push(entry);
  writeJSON(CONTACTS_FILE, contacts);

  res.status(201).json({ success: true, message: "Thanks! We'll be in touch soon.", id: entry.id });
});

// simple admin-style listing (in a real app this would be authenticated)
app.get("/api/contact", (req, res) => {
  const contacts = readJSON(CONTACTS_FILE, []);
  res.json({ count: contacts.length, results: contacts });
});

// ---------- newsletter ----------
app.post("/api/subscribe", (req, res) => {
  const { email } = req.body || {};
  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ error: "Please provide a valid email address" });
  }
  const subscribers = readJSON(SUBSCRIBERS_FILE, []);
  if (subscribers.some((s) => s.email === email)) {
    return res.json({ success: true, message: "You're already subscribed!" });
  }
  subscribers.push({ email, subscribedAt: new Date().toISOString() });
  writeJSON(SUBSCRIBERS_FILE, subscribers);
  res.status(201).json({ success: true, message: "Subscribed! Watch your inbox for travel tips." });
});

// ---------- health ----------
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// fallback to index.html for any non-API route (simple multi-page site, so
// this mainly helps if the site is later converted to a single-page app)
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  const indexPath = path.join(FRONTEND_DIR, "index.html");
  if (fs.existsSync(indexPath) && !path.extname(req.path)) {
    return res.sendFile(indexPath);
  }
  next();
});

app.listen(PORT, () => {
  console.log(`Visit Sri Lanka server running at http://localhost:${PORT}`);
});
