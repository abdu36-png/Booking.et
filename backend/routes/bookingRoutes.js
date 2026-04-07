import express from "express";
import { getUnavailableDates } from "../controllers/bookingController.js";

const router = express.Router();

router.get("/listing/:listingId/unavailable", getUnavailableDates);

export default router;
