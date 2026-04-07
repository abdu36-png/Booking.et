import Booking from "../models/Booking.js";

export const getUnavailableDates = async (req, res) => {
  try {
    const bookings = await Booking.find({
      listing: req.params.listingId,
      status: "confirmed",
      paymentStatus: "paid",
    })
      .select("checkIn checkOut")
      .sort({ checkIn: 1 });

    return res.status(200).json({
      bookings: bookings.map((booking) => ({
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load unavailable dates.", error: error.message });
  }
};
