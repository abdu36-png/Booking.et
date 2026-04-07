import express from "express";
import {
  createListing,
  deleteListing,
  getListingById,
  getListings,
  updateListing,
} from "../controllers/listingController.js";
import { protect } from "../middleware/authMiddleware.js";
import { canManageListing, requireHost } from "../middleware/listingMiddleware.js";
import { uploadListingImage } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getListings);
router.get("/:id", getListingById);
router.post("/", protect, requireHost, uploadListingImage, createListing);
router.put("/:id", protect, canManageListing, uploadListingImage, updateListing);
router.delete("/:id", protect, canManageListing, deleteListing);

export default router;
