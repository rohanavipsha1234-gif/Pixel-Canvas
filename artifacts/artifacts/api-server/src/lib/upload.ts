import multer from "multer";
import sharp from "sharp";
import path from "path";
import fs from "fs";
import crypto from "crypto";

// Resolve uploads directory relative to the project root
const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");
const THUMBS_DIR = path.resolve(UPLOADS_DIR, "thumbs");

// Ensure dirs exist on startup
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(THUMBS_DIR, { recursive: true });

// Multer: store in memory so sharp can process before writing to disk
export const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 }, // 500 MB
  fileFilter(_req, file, cb) {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, WEBP, and GIF images are allowed"));
    }
  },
});

export interface ProcessedImage {
  filename: string;
  thumbFilename: string;
  width: number;
  height: number;
  fileSize: number;
}

/**
 * Compress the uploaded image, generate a thumbnail, and persist both to disk.
 * Returns filenames and dimensions for storage in the DB.
 */
export async function processUploadedImage(
  buffer: Buffer,
  originalMimetype: string,
): Promise<ProcessedImage> {
  const id = crypto.randomBytes(12).toString("hex");
  const ext = originalMimetype === "image/png" ? "png" : "webp";
  const filename = `${id}.${ext}`;
  const thumbFilename = `${id}_thumb.webp`;

  // Compress original (max 4K, quality 85)
  const image = sharp(buffer).rotate(); // auto-rotate from EXIF
  const metadata = await image.metadata();
  const origWidth = metadata.width ?? 1920;
  const origHeight = metadata.height ?? 1080;

  const maxDim = 3840;
  const needsResize = origWidth > maxDim || origHeight > maxDim;

  const compressed = needsResize
    ? image.resize({ width: maxDim, height: maxDim, fit: "inside", withoutEnlargement: true })
    : image;

  const outputBuffer =
    ext === "png"
      ? await compressed.png({ quality: 85, compressionLevel: 8 }).toBuffer()
      : await compressed.webp({ quality: 85 }).toBuffer();

  fs.writeFileSync(path.join(UPLOADS_DIR, filename), outputBuffer);

  // Generate thumbnail at 800px wide
  const thumbBuffer = await sharp(buffer)
    .rotate()
    .resize({ width: 800, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

  fs.writeFileSync(path.join(THUMBS_DIR, thumbFilename), thumbBuffer);

  // Re-read final dimensions from compressed output
  const finalMeta = await sharp(outputBuffer).metadata();
  const width = finalMeta.width ?? origWidth;
  const height = finalMeta.height ?? origHeight;

  return {
    filename,
    thumbFilename,
    width,
    height,
    fileSize: outputBuffer.length,
  };
}
