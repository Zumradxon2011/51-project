const express = require("express");
const { movies, sessions } = require("../data/db");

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
router.get("/", (req, res) => {
  let { genre, page = 1, limit = 10 } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);

  let filteredMovies = movies;

  if (genre) {
    filteredMovies = filteredMovies.filter(
      (m) => m.genre.toLowerCase() === genre.toLowerCase()
    );
  }

  const total = filteredMovies.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const startIndex = (page - 1) * limit;
  const paginatedMovies = filteredMovies.slice(startIndex, startIndex + limit);

  res.json({
    data: paginatedMovies,
    page,
    limit,
    total,
    totalPages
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
 */
router.get("/:id", (req, res) => {
  const movieId = parseInt(req.params.id);
  const movie = movies.find((m) => m.id === movieId);

  if (!movie) {
    return res.status(404).json({ error: "Film topilmadi" });
  }

  const movieSessions = sessions.filter((s) => s.movieId === movieId);

  res.json({
    ...movie,
    sessions: movieSessions
  });
});

module.exports = router;