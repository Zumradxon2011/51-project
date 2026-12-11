const express = require("express");
const Session = require("../models/Session");
const Booking = require("../models/Booking");
const { getNextId } = require("../models/Counter");
const authMiddleware = require("../middleware/auth");

const router = express.Router();
const MAX_SEATS_PER_SESSION = 4;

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
 *         content:
 *           application/json:
 *             example: { "id": 1, "userId": 1, "sessionId": 1, "row": 3, "seat": 5, "createdAt": "2026-10-01T12:00:00.000Z" }
 *       400:
 *         description: Zal chegarasidan tashqari yoki 4 tadan ko'p joy band qilingan
 *         content:
 *           application/json:
 *             examples:
 *               outOfHall:
 *                 summary: Zal chegarasidan tashqarida
 *                 value: { "error": "Kiritilgan joy zal chegarasidan tashqarida" }
 *               limit:
 *                 summary: 4 ta joy limiti
 *                 value: { "error": "Bitta seans uchun 4 tadan ortiq joy band qila olmaysiz" }
 *       401:
 *         description: Token yo'q yoki yaroqsiz
 *         content:
 *           application/json:
 *             example: { "error": "Token taqdim etilmadi" }
 *       404:
 *         description: Seans topilmadi
 *         content:
 *           application/json:
 *             example: { "error": "Seans topilmadi" }
 *       409:
 *         description: Bu joy band qilingan
 *         content:
 *           application/json:
 *             example: { "error": "Bu joy band" }
 */
router.post("/", authMiddleware, async (req, res) => {
  const body = req.body || {};
  const sessionId = Number(body.sessionId);
  const row = Number(body.row);
  const seat = Number(body.seat);
  const userId = req.user.id;

  if (!Number.isInteger(sessionId)) {
    return res.status(404).json({ error: "Seans topilmadi" });
  }

  const session = await Session.findOne({ id: sessionId });
  if (!session) {
    return res.status(404).json({ error: "Seans topilmadi" });
  }

  if (!Number.isInteger(row) || !Number.isInteger(seat)) {
    return res.status(400).json({ error: "row va seat butun son bo'lishi kerak" });
  }

  if (row < 1 || row > session.rows || seat < 1 || seat > session.seatsPerRow) {
    return res.status(400).json({ error: "Kiritilgan joy zal chegarasidan tashqarida" });
  }

  const isTaken = await Booking.exists({ sessionId, row, seat });
  if (isTaken) {
    return res.status(409).json({ error: "Bu joy band" });
  }

  const userBookingsCount = await Booking.countDocuments({ sessionId, userId });
  if (userBookingsCount >= MAX_SEATS_PER_SESSION) {
    return res.status(400).json({ error: "Bitta seans uchun 4 tadan ortiq joy band qila olmaysiz" });
  }

  try {
    const newBooking = await Booking.create({
      id: await getNextId("bookingId"),
      userId,
      sessionId,
      row,
      seat
    });
    res.status(201).json(newBooking);
  } catch (err) {
    // Someone booked the same seat between our check and insert
    if (err.code === 11000) {
      return res.status(409).json({ error: "Bu joy band" });
    }
    throw err;
  }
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
 *       401:
 *         description: Token yo'q yoki yaroqsiz
 */
router.get("/my", authMiddleware, async (req, res) => {
  const myBookings = await Booking.find({ userId: req.user.id }).sort({ id: 1 });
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
 *       401:
 *         description: Token yo'q yoki yaroqsiz
 *       403:
 *         description: Birovning bandini o'chirish taqiqlanadi
 *         content:
 *           application/json:
 *             example: { "error": "Siz faqat o'zingizning band qilgan joyingizni bekor qila olasiz" }
 *       404:
 *         description: Band qilingan joy topilmadi
 */
router.delete("/:id", authMiddleware, async (req, res) => {
  const bookingId = Number(req.params.id);
  const booking = Number.isInteger(bookingId)
    ? await Booking.findOne({ id: bookingId })
    : null;

  if (!booking) {
    return res.status(404).json({ error: "Band qilingan joy topilmadi" });
  }

  if (booking.userId !== req.user.id) {
    return res.status(403).json({ error: "Siz faqat o'zingizning band qilgan joyingizni bekor qila olasiz" });
  }

  await booking.deleteOne();

  res.json({ message: "Band qilish bekor qilindi" });
});

module.exports = router;
