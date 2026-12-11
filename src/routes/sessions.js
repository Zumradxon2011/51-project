const express = require("express");
const Session = require("../models/Session");
const Movie = require("../models/Movie");
const Booking = require("../models/Booking");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Sessions
 *   description: Seanslar va joylar
 */

/**
 * @swagger
 * /sessions:
 *   get:
 *     summary: Barcha seanslar ro'yxati
 *     tags: [Sessions]
 *     responses:
 *       200:
 *         description: Seanslar ro'yxati
 */
router.get("/", async (req, res) => {
  const sessions = await Session.find().sort({ id: 1 });
  const movies = await Movie.find({ id: { $in: sessions.map((s) => s.movieId) } });

  const sessionsWithMovies = sessions.map((s) => {
    const movie = movies.find((m) => m.id === s.movieId);
    return {
      ...s.toJSON(),
      movie: movie ? { id: movie.id, title: movie.title, poster: movie.poster } : null
    };
  });
  res.json(sessionsWithMovies);
});

/**
 * @swagger
 * /sessions/{id}:
 *   get:
 *     summary: Seans ma'lumotlarini olish
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Seans ID
 *     responses:
 *       200:
 *         description: Seans ma'lumotlari
 *       404:
 *         description: Seans topilmadi
 */
router.get("/:id", async (req, res) => {
  const sessionId = Number(req.params.id);
  const session = Number.isInteger(sessionId) ? await Session.findOne({ id: sessionId }) : null;

  if (!session) {
    return res.status(404).json({ error: "Seans topilmadi" });
  }

  const movie = await Movie.findOne({ id: session.movieId });
  res.json({
    ...session.toJSON(),
    movie: movie || null
  });
});

/**
 * @swagger
 * /sessions/{id}/seats:
 *   get:
 *     summary: Seansdagi joylar xaritasi (taken true/false)
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Seans ID raqami
 *     responses:
 *       200:
 *         description: Joylar ro'yxati holati bilan
 *       404:
 *         description: Seans topilmadi
 */
router.get("/:id/seats", async (req, res) => {
  const sessionId = Number(req.params.id);
  const session = Number.isInteger(sessionId) ? await Session.findOne({ id: sessionId }) : null;

  if (!session) {
    return res.status(404).json({ error: "Seans topilmadi" });
  }

  const sessionBookings = await Booking.find({ sessionId });
  // "row-seat" keys give O(1) lookup instead of scanning bookings per seat
  const takenSet = new Set(sessionBookings.map((b) => `${b.row}-${b.seat}`));

  const seats = [];
  for (let r = 1; r <= session.rows; r++) {
    for (let s = 1; s <= session.seatsPerRow; s++) {
      seats.push({ row: r, seat: s, taken: takenSet.has(`${r}-${s}`) });
    }
  }

  res.json({
    sessionId: session.id,
    hall: session.hall,
    rows: session.rows,
    seatsPerRow: session.seatsPerRow,
    seats
  });
});

module.exports = router;
