import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { DATA_DIR } from "@/lib/server-store";

const NAME_RE = /^[0-9a-f-]{36}\.jpg$/;
const uploadPath = (name: string) => path.join(DATA_DIR, "uploads", name);

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export const isUploadUrl = (url: string) =>
  url.startsWith("/uploads/") && NAME_RE.test(url.slice(9)) && existsSync(uploadPath(url.slice(9)));

export function readUpload(name: string) {
  return NAME_RE.test(name) && existsSync(uploadPath(name)) ? readFileSync(uploadPath(name)) : null;
}

/**
 * Saves a photo as a fresh JPEG. Re-encoding proves it really is an image and
 * drops hidden data such as the GPS position phones record. Null if it isn't
 * a JPEG, PNG or WebP.
 */
export async function saveUpload(bytes: Buffer) {
  try {
    const image = sharp(bytes, { limitInputPixels: 60_000_000 });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format ?? "")) return null;

    const jpeg = await image
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#f4efe5" })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();

    const name = `${randomUUID()}.jpg`;
    mkdirSync(path.dirname(uploadPath(name)), { recursive: true });
    writeFileSync(uploadPath(name), jpeg);
    return `/uploads/${name}`;
  } catch {
    return null;
  }
}
