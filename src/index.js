require("dotenv").config();
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const { connectDB } = require("./data/db");

const authRoutes = require("./routes/auth");
const moviesRoutes = require("./routes/movies");
const sessionsRoutes = require("./routes/sessions");
const bookingsRoutes = require("./routes/bookings");

const path = require("path");

// 1. Avval app e'lon qilinadi
const app = express();

// 2. Middlewaredan foydalaniladi
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../client/dist")));

// 3. Swagger va Routelar ulanadi
// Raw OpenAPI spec: the MCP server reads it to build its tools
app.get("/api-docs.json", (req, res) => res.json(swaggerSpec));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const fs = require("fs");
const indexHtmlPath = path.join(__dirname, "../client/dist/index.html");
app.get("/", (req, res) => {
  if (fs.existsSync(indexHtmlPath)) {
    return res.sendFile(indexHtmlPath);
  }
  res.json({ message: "CineBook API ishlayapti", docs: "/api-docs" });
});

app.use("/auth", authRoutes);
app.use("/movies", moviesRoutes);
app.use("/sessions", sessionsRoutes);
app.use("/bookings", bookingsRoutes);

// Unknown routes: JSON like every other API error (Express default is HTML)
app.use((req, res) => {
  res.status(404).json({ error: "Bunday manzil topilmadi" });
});

// Express 5 forwards rejected async handlers here: answer with JSON, not HTML
app.use((err, req, res, next) => {
  // Client mistakes carry their own 4xx status, e.g. broken JSON from
  // express.json() is 400 "entity.parse.failed", a too large body is 413
  const status = err.status || err.statusCode;
  if (status >= 400 && status < 500) {
    const message = err.type === "entity.parse.failed" ? "JSON formati noto'g'ri" : err.message;
    return res.status(status).json({ error: message });
  }
  console.error(err);
  res.status(500).json({ error: "Serverda xatolik yuz berdi" });
});

// 4. Avval MongoDB'ga ulanamiz, keyin server ishga tushadi
const PORT = process.env.PORT || 3000;
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB'ga ulanib bo'lmadi:", err.message);
    process.exit(1);
  });