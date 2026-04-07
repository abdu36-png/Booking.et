import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    checkIn: {
      type: Date,
      required: true,
    },
    checkOut: {
      type: Date,
      required: true,
    },
    nights: {
      type: Number,
      required: true,
      min: 1,
    },
    pricePerNight: {
      type: Number,
      required: true,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      default: "ETB",
    },
    txRef: {
      type: String,
      unique: true,
      sparse: true,
    },
    chapaReference: {
      type: String,
      default: null,
    },
    paymentMethod: {
      type: String,
      default: null,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    status: {
      type: String,
      enum: ["pending_payment", "confirmed", "cancelled", "payment_failed"],
      default: "pending_payment",
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ listing: 1, checkIn: 1, checkOut: 1 });


const Booking = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);

export default Booking;
