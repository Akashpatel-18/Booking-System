const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  customerName: String,
  customerEmail: String,
  bookingDate: Date,
  bookingType: { type: String, enum: ["Full Day", "Half Day", "Custom"] },
  bookingSlot: { type: String, enum: ["First Half", "Second Half"] },
  startTime: Date,
  endTime: Date,
}, { timestamps: true });

bookingSchema.index({ bookingDate: 1, startTime: 1, endTime: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
