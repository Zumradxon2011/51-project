const mongoose = require("mongoose");
const jsonOptions = require("./jsonOptions");

const sessionSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    movieId: { type: Number, required: true, index: true },
    time: { type: String, required: true },
    hall: { type: String, required: true },
    rows: { type: Number, required: true, min: 1 },
    seatsPerRow: { type: Number, required: true, min: 1 }
  },
  { toJSON: jsonOptions }
);

module.exports = mongoose.model("Session", sessionSchema);
