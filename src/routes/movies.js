const express = require("express");
const Movie = require("../models/Movie");
const Session = require("../models/Session");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Movies
 *   description: Filmlar va seanslar ro'yxati
 */

/**
 * @swagger
 * /movies:
 *   get:
 *     summary: Filmlar ro'yxatini olish (filter va pagination bilan)
 *     tags: [Movies]
 *     parameters:
 *       - in: query
 *         name: genre
 *         schema:
 *           type: string
 *         description: Film janri bo'yicha filter (masalan, action)
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Sahifa raqami
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Har bir sahifadagi elementlar soni
 *     responses:
 *       200:
 *         description: Muvaffaqiyatli qaytarildi
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 total:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 */
router.get("/", async (req, res) => {
  // Invalid or < 1 values fall back to defaults (avoids limit=0 -> Infinity pages)
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.max(parseInt(req.query.limit) || 10, 1);
  // ?genre=a&genre=b arrives as an array: only a single string is a valid filter
  const genre = typeof req.query.genre === "string" ? req.query.genre.trim().toLowerCase() : "";
  const filter = genre ? { genre } : {};

  const [total, data] = await Promise.all([
    Movie.countDocuments(filter),
    Movie.find(filter)
      .sort({ id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
  ]);

  res.json({
    data,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1
  });
});

/**
 * @swagger
 * /movies/{id}:
 *   get:
 *     summary: ID bo'yicha film va uning seanslarini olish
 *     tags: [Movies]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Film ID raqami
 *     responses:
 *       200:
 *         description: Film ma'lumotlari va seanslar
 *       404:
 *         description: Film topilmadi
 *         content:
 *           application/json:
 *             example: { "error": "Film topilmadi" }
 */
router.get("/:id", async (req, res) => {
  const movieId = Number(req.params.id);
  const movie = Number.isInteger(movieId) ? await Movie.findOne({ id: movieId }) : null;

  if (!movie) {
    return res.status(404).json({ error: "Film topilmadi" });
  }

  const movieSessions = await Session.find({ movieId }).sort({ time: 1 });

  res.json({
    ...movie.toJSON(),
    sessions: movieSessions
  });
});

module.exports = router;
