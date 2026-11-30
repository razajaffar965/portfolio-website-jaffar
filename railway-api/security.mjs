import { randomBytes, scrypt as derive, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
const scrypt = promisify(derive);
export const digest = (value) => createHash("sha256").update(value).digest("hex");
export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await scrypt(password, salt, 64)).toString("hex")}`;
}
export async function verifyPassword(password, encoded) {
  const [salt, hash] = (encoded || "").split(":");
  if (!salt || !hash || hash.length !== 128) return false;
  return timingSafeEqual(await scrypt(password, salt, 64), Buffer.from(hash, "hex"));
}
export function detectMedia(buffer, mime) {
  if (mime === "application/pdf" && buffer.subarray(0, 5).toString() === "%PDF-") return "raw";
  if (
    mime === "image/png" &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  )
    return "image";
  if (mime === "image/jpeg" && buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255)
    return "image";
  if (
    mime === "image/webp" &&
    buffer.subarray(0, 4).toString() === "RIFF" &&
    buffer.subarray(8, 12).toString() === "WEBP"
  )
    return "image";
  if (mime === "video/mp4" && buffer.subarray(4, 8).toString() === "ftyp") return "video";
  return null;
}
export const isAdmin = (role) => role === "admin";
