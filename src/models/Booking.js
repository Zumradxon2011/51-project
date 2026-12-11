const mongoose = require("mongoose");
const jsonOptions = require("./jsonOptions");

const bookingSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    userId: { type: Number, required: true, index: true },
    sessionId: { type: Number, required: true },
    row: { type: Number, required: true },
    seat: { type: Number, required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false }, toJSON: jsonOptions }
);

// One seat in one session can exist only once. Even if two users click
// at the same millisecond, MongoDB rejects the second insert (code 11000).
bookingSchema.index({ sessionId: 1, row: 1, seat: 1 }, { unique: true });

module.exports = mongoose.model("Booking", bookingSchema);
