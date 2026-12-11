const mongoose = require("mongoose");
const jsonOptions = require("./jsonOptions");

const userSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false -> password is never returned unless asked explicitly
    password: { type: String, required: true, select: false }
  },
  { timestamps: true, toJSON: jsonOptions }
);

module.exports = mongoose.model("User", userSchema);
