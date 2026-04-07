import Listing from "../models/Listing.js";
import { compressAndStoreImage } from "../utils/processImageUpload.js";

const resolveImageUrl = async (req) => {
  if (req.file) {
    return compressAndStoreImage(req.file);
  }

  return req.body.imageUrl;
};

export const createListing = async (req, res) => {
  try {
    const { title, description, location, pricePerNight } = req.body;
    const imageUrl = await resolveImageUrl(req);

    if (
      !title ||
      !description ||
      !location ||
      pricePerNight === undefined ||
      pricePerNight === null ||
      !imageUrl
    ) {
      return res.status(400).json({ message: "All listing fields are required." });
    }

    const listing = await Listing.create({
      title,
      description,
      location,
      pricePerNight,
      imageUrl,
      host: req.user.userId,
    });

    const populatedListing = await listing.populate("host", "name email role");

    return res.status(201).json({
      message: "Listing created successfully.",
      listing: populatedListing,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create listing.", error: error.message });
  }
};

export const getListings = async (req, res) => {
  try {
    const { location, minPrice, maxPrice } = req.query;
    const query = {};
    const parsedMinPrice = minPrice ? Number(minPrice) : null;
    const parsedMaxPrice = maxPrice ? Number(maxPrice) : null;

    if (
      (minPrice && Number.isNaN(parsedMinPrice)) ||
      (maxPrice && Number.isNaN(parsedMaxPrice))
    ) {
      return res.status(400).json({ message: "Price filters must be valid numbers." });
    }

    if (location) {
      query.location = {
        $regex: location,
        $options: "i",
      };
    }

    if (minPrice || maxPrice) {
      query.pricePerNight = {};

      if (minPrice) {
        query.pricePerNight.$gte = parsedMinPrice;
      }

      if (maxPrice) {
        query.pricePerNight.$lte = parsedMaxPrice;
      }
    }

    const listings = await Listing.find(query)
      .populate("host", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      listings,
      filters: {
        location: location || "",
        minPrice: minPrice || "",
        maxPrice: maxPrice || "",
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch listings.", error: error.message });
  }
};

export const getListingById = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate("host", "name email role");

    if (!listing) {
      return res.status(404).json({ message: "Listing not found." });
    }

    return res.status(200).json({ listing });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch listing.", error: error.message });
  }
};

export const updateListing = async (req, res) => {
  try {
    const { title, description, location, pricePerNight, imageUrl } = req.body;
    const listing = req.listing;
    const uploadedImageUrl = req.file ? await compressAndStoreImage(req.file) : imageUrl;

    if (title !== undefined) {
      listing.title = title;
    }

    if (description !== undefined) {
      listing.description = description;
    }

    if (location !== undefined) {
      listing.location = location;
    }

    if (pricePerNight !== undefined) {
      listing.pricePerNight = pricePerNight;
    }

    if (uploadedImageUrl !== undefined) {
      listing.imageUrl = uploadedImageUrl;
    }

    await listing.save();
    await listing.populate("host", "name email role");

    return res.status(200).json({
      message: "Listing updated successfully.",
      listing,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update listing.", error: error.message });
  }
};

export const deleteListing = async (req, res) => {
  try {
    await req.listing.deleteOne();

    return res.status(200).json({ message: "Listing deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete listing.", error: error.message });
  }
};
