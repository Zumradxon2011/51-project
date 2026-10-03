require("dotenv").config();
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");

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

// 4. Server ishga tushiriladi
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});