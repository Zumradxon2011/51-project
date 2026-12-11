const mongoose = require("mongoose");

// Auto-increment counters, e.g. { _id: "userId", seq: 3 }.
// Keeps numeric ids (1, 2, 3...) instead of long ObjectIds.
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 }
});

const Counter = mongoose.model("Counter", counterSchema);

// $inc is atomic, so two parallel requests never get the same id
async function getNextId(name) {
  const counter = await Counter.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" }
  );
  return counter.seq;
}

module.exports = { Counter, getNextId };
