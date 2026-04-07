import express from "express";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
import Booking from "../models/Booking.js";
import Listing from "../models/Listing.js";
import User from "../models/User.js";

const router = express.Router();

router.get("/", protect, authorizeRoles("user", "host", "admin"), async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("name email role createdAt");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({
      user,
      role: user.role,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load dashboard overview.", error: error.message });
  }
});

router.get("/my-bookings", protect, authorizeRoles("user"), async (req, res) => {
  try {
    const bookings = await Booking.find({
      guest: req.user.userId,
      paymentStatus: "paid",
      status: "confirmed",
    })
      .populate({
        path: "listing",
        select: "title location imageUrl pricePerNight host",
        populate: {
          path: "host",
          select: "name email",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({ bookings });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load bookings.", error: error.message });
  }
});

router.get("/host/properties", protect, authorizeRoles("host"), async (req, res) => {
  try {
    const listings = await Listing.find({ host: req.user.userId }).sort({ createdAt: -1 });
    const listingIds = listings.map((listing) => listing._id);
    const bookings = await Booking.find({
      listing: { $in: listingIds },
      paymentStatus: "paid",
      status: "confirmed",
    })
      .populate("guest", "name email")
      .sort({ createdAt: -1 });

    const bookingCountByListing = new Map();
    const revenueByListing = new Map();

    bookings.forEach((booking) => {
      const listingId = booking.listing.toString();
      bookingCountByListing.set(listingId, (bookingCountByListing.get(listingId) || 0) + 1);
      revenueByListing.set(listingId, (revenueByListing.get(listingId) || 0) + booking.totalPrice);
    });

    const properties = listings.map((listing) => ({
      ...listing.toObject(),
      bookingCount: bookingCountByListing.get(listing._id.toString()) || 0,
      totalRevenue: revenueByListing.get(listing._id.toString()) || 0,
    }));

    return res.status(200).json({
      properties,
      recentBookings: bookings.slice(0, 8),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load host properties.", error: error.message });
  }
});

router.get("/admin/users", protect, authorizeRoles("admin"), async (_req, res) => {
  try {
    const users = await User.find().select("name email role createdAt").sort({ createdAt: -1 });
    const listings = await Listing.find()
      .select("title location host createdAt")
      .populate("host", "name email")
      .sort({ createdAt: -1 });
    const bookings = await Booking.find()
      .select("totalPrice paymentStatus status guest listing createdAt currency")
      .populate("guest", "name email")
      .populate("listing", "title")
      .sort({ createdAt: -1 });

    const metrics = {
      users: users.length,
      hosts: users.filter((user) => user.role === "host").length,
      admins: users.filter((user) => user.role === "admin").length,
      listings: listings.length,
      confirmedBookings: bookings.filter((booking) => booking.status === "confirmed").length,
      revenue: bookings
        .filter((booking) => booking.paymentStatus === "paid" && booking.status === "confirmed")
        .reduce((total, booking) => total + booking.totalPrice, 0),
    };

    return res.status(200).json({
      metrics,
      users,
      recentListings: listings.slice(0, 8),
      recentBookings: bookings.slice(0, 8),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load admin oversight.", error: error.message });
  }
});

export default router;
