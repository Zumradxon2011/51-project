const mongoose = require("mongoose");
const jsonOptions = require("./jsonOptions");

const movieSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    title: { type: String, required: true },
    genre: { type: String, required: true, lowercase: true, index: true },
    duration: Number,
    rating: Number,
    poster: String,
    backdrop: String,
    description: String
  },
  { toJSON: jsonOptions }
);

module.exports = mongoose.model("Movie", movieSchema);
