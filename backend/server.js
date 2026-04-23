import express from "express";
import cors from "cors";
import pool from "./db.js";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// Needed in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root
dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ message: "API is running successfully 🚀" });
});

app.get("/api/users", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email FROM users ORDER BY id ASC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Database query failed:", error);
    res.status(500).json({ error: "Database query failed" });
  }
});

app.post("/api/users", async (req, res) => {
  try {
    const { name, email } = req.body;

    const result = await pool.query(
      "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email",
      [name, email]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Insert failed:", error);
    res.status(500).json({ error: "Insert failed" });
  }
});

app.get("/api/bookings", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, full_name, email, booking_date, attendees, created_at FROM bookings ORDER BY created_at DESC"
    );

    res.json({
      ok: true,
      data: result.rows,
    });
  } catch (error) {
    console.error("Bookings query failed:", error);
    res.status(500).json({ ok: false, error: "Failed to fetch bookings" });
  }
});

app.post("/api/bookings", async (req, res) => {
  const { fullName, emailAddress, bookingDate, attendees } = req.body;

  if (
    typeof fullName !== "string" ||
    fullName.trim().length < 3 ||
    typeof emailAddress !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress.trim()) ||
    typeof bookingDate !== "string" ||
    !bookingDate ||
    !Number.isInteger(attendees) ||
    attendees < 1 ||
    attendees > 8
  ) {
    return res.status(400).json({
      ok: false,
      error: "Invalid booking payload",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO bookings (full_name, email, booking_date, attendees)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, email, booking_date, attendees, created_at`,
      [fullName.trim(), emailAddress.trim(), bookingDate, attendees]
    );

    res.status(201).json({
      ok: true,
      data: result.rows[0],
      message: "Booking created successfully",
    });
  } catch (error) {
    console.error("Booking insert failed:", error);
    res.status(500).json({ ok: false, error: "Failed to create booking" });
  }
});

app.listen(PORT, () => {
  console.log(`API listening on port ${PORT}`);
});