import Listing from "../models/Listing.js";

export const requireHost = (req, res, next) => {
  if (req.user?.role !== "host") {
    return res.status(403).json({ message: "Only hosts can create listings." });
  }

  return next();
};

export const canManageListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: "Listing not found." });
    }

    const isOwner = listing.host.toString() === req.user.userId;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "You do not have permission to modify this listing." });
    }

    req.listing = listing;
    return next();
  } catch (error) {
    return res.status(500).json({ message: "Failed to validate listing access.", error: error.message });
  }
};
