const express = require("express");
const { sessions, bookings, movies } = require("../data/db");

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
router.get("/", (req, res) => {
  const sessionsWithMovies = sessions.map((s) => {
    const movie = movies.find((m) => m.id === s.movieId);
    return {
      ...s,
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
router.get("/:id", (req, res) => {
  const sessionId = parseInt(req.params.id);
  const session = sessions.find((s) => s.id === sessionId);

  if (!session) {
    return res.status(404).json({ error: "Seans topilmadi" });
  }

  const movie = movies.find((m) => m.id === session.movieId);
  res.json({
    ...session,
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
router.get("/:id/seats", (req, res) => {
  const sessionId = parseInt(req.params.id);
  const session = sessions.find((s) => s.id === sessionId);

  if (!session) {
    return res.status(404).json({ error: "Seans topilmadi" });
  }

  const sessionBookings = bookings.filter((b) => b.sessionId === sessionId);

  const seats = [];
  for (let r = 1; r <= session.rows; r++) {
    for (let s = 1; s <= session.seatsPerRow; s++) {
      const isTaken = sessionBookings.some(
        (b) => b.row === r && b.seat === s
      );
      seats.push({
        row: r,
        seat: s,
        taken: isTaken
      });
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