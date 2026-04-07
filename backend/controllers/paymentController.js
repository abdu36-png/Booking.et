import axios from "axios";
import crypto from "crypto";
import Booking from "../models/Booking.js";
import Listing from "../models/Listing.js";
import User from "../models/User.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const CHAPA_BASE_URL = "https://api.chapa.co/v1/transaction";

const normalizeDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const calculateNights = (checkIn, checkOut) =>
  Math.ceil((checkOut.getTime() - checkIn.getTime()) / MS_PER_DAY);

const getChapaSecret = () => {
  if (!process.env.CHAPA_SECRET_KEY) {
    throw new Error("CHAPA_SECRET_KEY is not defined in the environment.");
  }

  return process.env.CHAPA_SECRET_KEY;
};

const getChapaCurrency = () => process.env.CHAPA_CURRENCY || "ETB";

const buildTransactionRef = () =>
  `booking-${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;

const splitName = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  return {
    firstName: parts[0] || "Guest",
    lastName: parts.slice(1).join(" ") || "User",
  };
};

const findConfirmedOverlap = async ({ listingId, checkIn, checkOut, excludeBookingId }) =>
  Booking.findOne({
    listing: listingId,
    status: "confirmed",
    paymentStatus: "paid",
    _id: excludeBookingId ? { $ne: excludeBookingId } : { $exists: true },
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  });

const verifyTransactionWithChapa = async (txRef) => {
  const response = await axios.get(`${CHAPA_BASE_URL}/verify/${txRef}`, {
    headers: {
      Authorization: `Bearer ${getChapaSecret()}`,
    },
  });

  return response.data;
};

const finalizeBookingFromVerification = async (booking, verificationResponse) => {
  const transaction = verificationResponse.data;
  const expectedAmount = booking.totalPrice.toFixed(2);
  const actualAmount = Number(transaction.amount).toFixed(2);
  const expectedCurrency = booking.currency;

  if (verificationResponse.status !== "success" || transaction.status !== "success") {
    booking.status = "payment_failed";
    booking.paymentStatus = "failed";
    await booking.save();
    throw new Error("Payment is not marked as successful by Chapa.");
  }

  if (transaction.tx_ref !== booking.txRef) {
    throw new Error("Transaction reference mismatch.");
  }

  if (actualAmount !== expectedAmount) {
    throw new Error("Verified payment amount does not match the booking total.");
  }

  if (transaction.currency !== expectedCurrency) {
    throw new Error("Verified payment currency does not match the booking currency.");
  }

  const overlappingBooking = await findConfirmedOverlap({
    listingId: booking.listing,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    excludeBookingId: booking._id,
  });

  if (overlappingBooking) {
    booking.status = "cancelled";
    booking.paymentStatus = "paid";
    booking.chapaReference = transaction.reference || booking.chapaReference;
    booking.paymentMethod = transaction.payment_method || booking.paymentMethod;
    await booking.save();
    throw new Error("Payment succeeded, but the dates were no longer available for confirmation.");
  }

  booking.status = "confirmed";
  booking.paymentStatus = "paid";
  booking.chapaReference = transaction.reference || booking.chapaReference;
  booking.paymentMethod = transaction.payment_method || booking.paymentMethod;
  await booking.save();

  return booking.populate([
    { path: "listing", select: "title location imageUrl pricePerNight" },
    { path: "guest", select: "name email role" },
  ]);
};

const verifyWebhookSignature = (req) => {
  const secret = process.env.CHAPA_WEBHOOK_SECRET;

  if (!secret) {
    throw new Error("CHAPA_WEBHOOK_SECRET is not defined in the environment.");
  }

  const signatures = [
    req.headers["x-chapa-signature"],
    req.headers["chapa-signature"],
  ].filter(Boolean);

  if (!signatures.length) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(req.body))
    .digest("hex");

  return signatures.some((signature) => signature === expectedSignature);
};

export const initializeChapaPayment = async (req, res) => {
  try {
    const { listingId, checkIn, checkOut } = req.body;

    if (!listingId || !checkIn || !checkOut) {
      return res.status(400).json({ message: "Listing, check-in, and check-out are required." });
    }

    const normalizedCheckIn = normalizeDate(checkIn);
    const normalizedCheckOut = normalizeDate(checkOut);

    if (!normalizedCheckIn || !normalizedCheckOut) {
      return res.status(400).json({ message: "Booking dates must be valid." });
    }

    if (normalizedCheckOut <= normalizedCheckIn) {
      return res.status(400).json({ message: "Check-out must be after check-in." });
    }

    const [listing, user] = await Promise.all([
      Listing.findById(listingId),
      User.findById(req.user.userId).select("name email"),
    ]);

    if (!listing) {
      return res.status(404).json({ message: "Listing not found." });
    }

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const overlappingBooking = await findConfirmedOverlap({
      listingId,
      checkIn: normalizedCheckIn,
      checkOut: normalizedCheckOut,
    });

    if (overlappingBooking) {
      return res.status(409).json({ message: "These dates are already booked." });
    }

    const nights = calculateNights(normalizedCheckIn, normalizedCheckOut);
    const pricePerNight = listing.pricePerNight;
    const totalPrice = nights * pricePerNight;
    const currency = getChapaCurrency();
    const txRef = buildTransactionRef();
    const { firstName, lastName } = splitName(user.name);

    const booking = await Booking.create({
      listing: listing._id,
      guest: req.user.userId,
      checkIn: normalizedCheckIn,
      checkOut: normalizedCheckOut,
      nights,
      pricePerNight,
      totalPrice,
      currency,
      txRef,
      status: "pending_payment",
      paymentStatus: "pending",
    });

    const backendUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

    const chapaResponse = await axios.post(
      `${CHAPA_BASE_URL}/initialize`,
      {
        amount: totalPrice.toFixed(2),
        currency,
        email: user.email,
        first_name: firstName,
        last_name: lastName,
        tx_ref: txRef,
        callback_url: `${backendUrl}/api/payments/chapa/callback`,
        return_url: `${clientUrl}/payment/success?tx_ref=${txRef}`,
        customization: {
          title: listing.title,
          description: `${nights} night booking in ${listing.location}`,
        },
        meta: {
          bookingId: booking._id.toString(),
          listingId: listing._id.toString(),
        },
      },
      {
        headers: {
          Authorization: `Bearer ${getChapaSecret()}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (chapaResponse.data.status !== "success") {
      booking.status = "payment_failed";
      booking.paymentStatus = "failed";
      await booking.save();

      return res.status(502).json({ message: "Failed to initialize Chapa checkout." });
    }

    return res.status(200).json({
      message: "Checkout initialized successfully.",
      txRef,
      bookingId: booking._id,
      checkoutUrl: chapaResponse.data.data.checkout_url,
      summary: {
        nights,
        pricePerNight,
        totalPrice,
        currency,
      },
    });
  } catch (error) {
    const statusCode = error.response?.status || 500;
    const message =
      error.response?.data?.message || error.message || "Failed to initialize payment.";

    return res.status(statusCode).json({ message });
  }
};

export const chapaWebhook = async (req, res) => {
  try {
    if (!verifyWebhookSignature(req)) {
      return res.status(401).json({ message: "Invalid webhook signature." });
    }

    if (req.body.status !== "success" || !req.body.tx_ref) {
      return res.status(200).json({ message: "Webhook ignored." });
    }

    const booking = await Booking.findOne({ txRef: req.body.tx_ref });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    if (booking.status === "confirmed" && booking.paymentStatus === "paid") {
      return res.status(200).json({ message: "Webhook already processed." });
    }

    const verificationResponse = await verifyTransactionWithChapa(req.body.tx_ref);
    await finalizeBookingFromVerification(booking, verificationResponse);

    return res.status(200).json({ message: "Webhook processed successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Webhook processing failed." });
  }
};

export const verifyChapaPaymentStatus = async (req, res) => {
  try {
    const booking = await Booking.findOne({ txRef: req.params.txRef }).populate([
      { path: "listing", select: "title location imageUrl pricePerNight" },
      { path: "guest", select: "name email role" },
    ]);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    if (booking.guest._id.toString() !== req.user.userId) {
      return res.status(403).json({ message: "You do not have access to this booking." });
    }

    const verificationResponse = await verifyTransactionWithChapa(req.params.txRef);

    let updatedBooking = booking;

    if (booking.status !== "confirmed" || booking.paymentStatus !== "paid") {
      updatedBooking = await finalizeBookingFromVerification(booking, verificationResponse);
    }

    return res.status(200).json({
      message: "Payment verified successfully.",
      booking: updatedBooking,
      payment: verificationResponse.data,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Payment verification failed." });
  }
};

export const chapaCallback = async (req, res) => {
  try {
    const txRef = req.query.tx_ref || req.query.trx_ref;

    if (!txRef) {
      return res.status(400).json({ message: "Missing transaction reference." });
    }

    const booking = await Booking.findOne({ txRef });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    const verificationResponse = await verifyTransactionWithChapa(txRef);

    if (booking.status !== "confirmed" || booking.paymentStatus !== "paid") {
      await finalizeBookingFromVerification(booking, verificationResponse);
    }

    return res.status(200).json({ message: "Callback processed successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Callback processing failed." });
  }
};
