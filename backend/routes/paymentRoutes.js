import express from "express";
import {
  chapaCallback,
  chapaWebhook,
  initializeChapaPayment,
  verifyChapaPaymentStatus,
} from "../controllers/paymentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/chapa/initialize", protect, initializeChapaPayment);
router.post("/chapa/webhook", chapaWebhook);
router.get("/chapa/verify/:txRef", protect, verifyChapaPaymentStatus);
router.get("/chapa/callback", chapaCallback);

export default router;
