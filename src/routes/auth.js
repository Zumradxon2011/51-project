const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { getNextId } = require("../models/Counter");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Autentifikatsiya yo'nalishlari
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Yangi foydalanuvchini ro'yxatdan o'tkazish
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ali Valiyev
 *               email:
 *                 type: string
 *                 example: ali@gmail.com
 *               password:
 *                 type: string
 *                 example: secret123
 *     responses:
 *       201:
 *         description: Muvaffaqiyatli ro'yxatdan o'tildi
 *       400:
 *         description: Barcha maydonlar to'ldirilmagan
 *         content:
 *           application/json:
 *             example: { "error": "Barcha maydonlarni to'ldiring" }
 *       409:
 *         description: Bu email allaqachon ro'yxatdan o'tgan
 *         content:
 *           application/json:
 *             example: { "error": "Bu email allaqachon ro'yxatdan o'tgan" }
 */
// Express 5 leaves req.body undefined when no JSON body is sent
const isFilledString = (v) => typeof v === "string" && v.trim() !== "";

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body || {};

  if (![name, email, password].every(isFilledString)) {
    return res.status(400).json({ error: "Barcha maydonlarni to'ldiring" });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    return res.status(409).json({ error: "Bu email allaqachon ro'yxatdan o'tgan" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const newUser = await User.create({
      id: await getNextId("userId"),
      name,
      email,
      password: hashedPassword
    });
    res.status(201).json({ message: "Muvaffaqiyatli ro'yxatdan o'tdingiz", userId: newUser.id });
  } catch (err) {
    // Two parallel registrations with the same email: unique index wins
    if (err.code === 11000) {
      return res.status(409).json({ error: "Bu email allaqachon ro'yxatdan o'tgan" });
    }
    throw err;
  }
});

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Tizimga kirish (Token olish)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: ali@gmail.com
 *               password:
 *                 type: string
 *                 example: secret123
 *     responses:
 *       200:
 *         description: Muvaffaqiyatli kirildi
 *         content:
 *           application/json:
 *             example: { "token": "eyJhbGciOiJIUzI1NiIs..." }
 *       401:
 *         description: Email yoki parol xato
 *         content:
 *           application/json:
 *             example: { "error": "Email yoki parol xato" }
 */
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!isFilledString(email) || !isFilledString(password)) {
    return res.status(401).json({ error: "Email yoki parol xato" });
  }

  // password has select:false in the schema, so request it explicitly
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user) {
    return res.status(401).json({ error: "Email yoki parol xato" });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(401).json({ error: "Email yoki parol xato" });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({ token });
});

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Joriy foydalanuvchi ma'lumotlarini olish
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Foydalanuvchi ma'lumotlari (parolsiz)
 *       401:
 *         description: Token taqdim etilmagan yoki yaroqsiz
 *         content:
 *           application/json:
 *             example: { "error": "Token taqdim etilmadi" }
 *       404:
 *         description: Foydalanuvchi topilmadi
 */
router.get("/me", authMiddleware, async (req, res) => {
  const user = await User.findOne({ id: req.user.id });
  if (!user) {
    return res.status(404).json({ error: "Foydalanuvchi topilmadi" });
  }

  res.json(user); // toJSON strips password, _id and __v
});

module.exports = router;
