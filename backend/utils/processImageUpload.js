import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDirectory = path.join(__dirname, "..", "uploads", "listings");

const ensureUploadsDirectory = async () => {
  await fs.mkdir(uploadsDirectory, { recursive: true });
};

const buildPublicUrl = (filename) => {
  const backendUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
  return `${backendUrl}/uploads/listings/${filename}`;
};

export const compressAndStoreImage = async (file) => {
  if (!file?.buffer) {
    return null;
  }

  await ensureUploadsDirectory();

  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.webp`;
  const outputPath = path.join(uploadsDirectory, filename);

  await sharp(file.buffer)
    .rotate()
    .resize({
      width: 1280,
      withoutEnlargement: true,
      fit: "inside",
    })
    .webp({ quality: 68, effort: 5 })
    .toFile(outputPath);

  return buildPublicUrl(filename);
};
