const express = require("express");
const { sessions, bookings } = require("../data/db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();
let currentBookingId = 1;

/**
 * @swagger
 * tags:
 *   name: Bookings
 *   description: Joylarni band qilish va boshqarish
 */

/**
 * @swagger
 * /bookings:
 *   post:
 *     summary: Seansda joy band qilish
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sessionId
 *               - row
 *               - seat
 *             properties:
 *               sessionId:
 *                 type: integer
 *                 example: 1
 *               row:
 *                 type: integer
 *                 example: 3
 *               seat:
 *                 type: integer
 *                 example: 5
 *     responses:
 *       201:
 *         description: Muvaffaqiyatli band qilindi
 *       400:
 *         description: Zal chegarasidan tashqari yoki 4 tadan ko'p joy band qilingan
 *       404:
 *         description: Seans topilmadi
 *       409:
 *         description: Bu joy band qilingan
 */
router.post("/", authMiddleware, (req, res) => {
  const sessionId = parseInt(req.body.sessionId);
  const row = parseInt(req.body.row);
  const seat = parseInt(req.body.seat);
  const userId = req.user.id;

  const session = sessions.find((s) => s.id === sessionId);
  if (!session) {
    return res.status(404).json({ error: "Seans topilmadi" });
  }

  if (!Number.isInteger(row) || !Number.isInteger(seat)) {
    return res.status(400).json({ error: "row va seat butun son bo'lishi kerak" });
  }

  if (row < 1 || row > session.rows || seat < 1 || seat > session.seatsPerRow) {
    return res.status(400).json({ error: "Kiritilgan joy zal chegarasidan tashqarida" });
  }

  const isTaken = bookings.some(
    (b) => b.sessionId === session.id && b.row === row && b.seat === seat
  );
  if (isTaken) {
    return res.status(409).json({ error: "Bu joy band" });
  }

  const userBookingsInSession = bookings.filter(
    (b) => b.sessionId === session.id && b.userId === userId
  );
  if (userBookingsInSession.length >= 4) {
    return res.status(400).json({ error: "Bitta seans uchun 4 tadan ortiq joy band qila olmaysiz" });
  }

  const newBooking = {
    id: currentBookingId++,
    userId,
    sessionId: session.id,
    row,
    seat,
    createdAt: new Date().toISOString()
  };

  bookings.push(newBooking);

  res.status(201).json(newBooking);
});

/**
 * @swagger
 * /bookings/my:
 *   get:
 *     summary: Faqat o'zimning band qilgan joylarimni olish
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Foydalanuvchining bandlovlari ro'yxati
 */
router.get("/my", authMiddleware, (req, res) => {
  const myBookings = bookings.filter((b) => b.userId === req.user.id);
  res.json(myBookings);
});

/**
 * @swagger
 * /bookings/{id}:
 *   delete:
 *     summary: Band qilingan joyni bekor qilish (o'chirish)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Band qilish ID raqami
 *     responses:
 *       200:
 *         description: Muvaffaqiyatli bekor qilindi
 *       403:
 *         description: Birovning bandini o'chirish taqiqlanadi
 *       404:
 *         description: Band qilingan joy topilmadi
 */
router.delete("/:id", authMiddleware, (req, res) => {
  const bookingId = parseInt(req.params.id);
  const bookingIndex = bookings.findIndex((b) => b.id === bookingId);

  if (bookingIndex === -1) {
    return res.status(404).json({ error: "Band qilingan joy topilmadi" });
  }

  const booking = bookings[bookingIndex];

  if (booking.userId !== req.user.id) {
    return res.status(403).json({ error: "Siz faqat o'zingizning band qilgan joyingizni bekor qila olasiz" });
  }

  bookings.splice(bookingIndex, 1);

  res.json({ message: "Band qilish bekor qilindi" });
});

module.exports = router;