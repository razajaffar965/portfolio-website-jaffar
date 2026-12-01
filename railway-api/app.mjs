import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import multer from "multer";
import { randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import { portfolioSchema } from "../src/lib/portfolio-schema.ts";
import { digest, verifyPassword, detectMedia, isAdmin } from "./security.mjs";
const prefix = "/api/portfolio-admin";
const cookieName = "portfolio_session";
const maxBytes = 20 * 1024 * 1024;
function sessionCookie(req) {
  const cookie = req.headers.cookie
    ?.split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(`${cookieName}=`));
  return cookie?.slice(cookieName.length + 1) || "";
}
export function createApp({ db, origin, production = true, mediaProvider }) {
  const app = express();
  app.use(express.json({ limit: "16kb" }));

  // Public contact form endpoint
  app.post(
    "/api/contact",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 5,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Too many messages. Please try again later." },
    }),
    async (req, res) => {
      // Only accept requests from your own website.
      if (req.headers.origin !== origin) {
        return res.status(403).json({ error: "Request origin is not allowed." });
      }

      const parsed = z
        .object({
          name: z.string().trim().min(2).max(100),
          email: z.email().max(254),
          message: z.string().trim().min(10).max(5000),
        })
        .safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          error: "Please enter a valid name, email address, and message.",
        });
      }

      const apiKey = process.env.RESEND_API_KEY;
      const from = process.env.RESEND_FROM_EMAIL;
      const to = process.env.CONTACT_TO_EMAIL;

      if (!apiKey || !from || !to) {
        return res.status(503).json({
          error: "The contact email service is not configured yet.",
        });
      }

      const { name, email, message } = parsed.data;

      try {
        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [to],
            reply_to: email,
            subject: `Portfolio enquiry from ${name}`,
            text: `You received a new portfolio enquiry.

Name: ${name}
Email: ${email}

Message:
${message}`,
          }),
        });

        if (!emailResponse.ok) {
          const errorDetails = await emailResponse.text();
          console.error("Resend email error:", errorDetails);
          return res.status(502).json({
            error: "Your message could not be sent. Please try again later.",
          });
        }

        return res.status(200).json({ success: true });
      } catch (error) {
        console.error("Contact email failure:", error.message);
        return res.status(500).json({
          error: "Something went wrong while sending your message.",
        });
      }
    },
  );

  app.set("trust proxy", 1);
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(prefix, (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use(prefix, express.json({ limit: "256kb" }));
  app.use(prefix, (req, res, next) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.headers.origin !== origin)
      return res.status(403).json({ error: "Request origin is not allowed." });
    next();
  });
  const cookies = { httpOnly: true, secure: production, sameSite: "strict", path: prefix };
  async function identity(req) {
    const token = sessionCookie(req);
    if (!token) return null;
    const session = await db
      .collection("sessions")
      .findOne({ tokenHash: digest(token), expiresAt: { $gt: new Date() } });
    if (!session) return null;
    const account = await db
      .collection("accounts")
      .findOne({ _id: session.accountId, enabled: true });
    const role = await db
      .collection("user_roles")
      .findOne({ accountId: session.accountId, role: "admin" });
    return account && isAdmin(role?.role) ? { id: account._id, email: account.email } : null;
  }
  const requireAdmin = async (req, res, next) => {
    const admin = await identity(req);
    if (!admin) return res.status(403).json({ error: "Admin access required. Sign in again." });
    req.admin = admin;
    next();
  };
  app.get(`${prefix}/status`, (_req, res) =>
    res.json({ connected: true, uploads: Boolean(mediaProvider) }),
  );
  app.get(`${prefix}/session`, async (req, res) => res.json({ admin: await identity(req) }));
  app.post(
    `${prefix}/login`,
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 10,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Too many attempts. Try again in 15 minutes." },
    }),
    async (req, res) => {
      const parsed = z
        .object({ email: z.email().max(254), password: z.string().min(1).max(256) })
        .safeParse(req.body);
      if (!parsed.success)
        return res.status(400).json({ error: "Enter a valid email and password." });
      const account = await db
        .collection("accounts")
        .findOne({ email: parsed.data.email.toLowerCase(), enabled: true });
      // A real dummy hash keeps unknown-account password work comparable.
      const hash =
        account?.passwordHash || "00000000000000000000000000000000:".concat("0".repeat(128));
      const valid = await verifyPassword(parsed.data.password, hash);
      const role =
        account &&
        (await db.collection("user_roles").findOne({ accountId: account._id, role: "admin" }));
      if (!valid || !account || !isAdmin(role?.role))
        return res.status(401).json({ error: "Invalid admin email or password." });
      const previous = sessionCookie(req);
      if (previous) await db.collection("sessions").deleteOne({ tokenHash: digest(previous) });
      const token = randomBytes(32).toString("hex");
      await db.collection("sessions").insertOne({
        tokenHash: digest(token),
        accountId: account._id,
        expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
      });
      res
        .cookie(cookieName, token, { ...cookies, maxAge: 8 * 60 * 60 * 1000 })
        .json({ admin: { id: account._id, email: account.email } });
    },
  );
  app.post(`${prefix}/logout`, async (req, res) => {
    await db.collection("sessions").deleteOne({ tokenHash: digest(sessionCookie(req)) });
    res.clearCookie(cookieName, cookies).json({ ok: true });
  });
  app.get(`${prefix}/content`, async (_req, res) => {
    const row = await db.collection("portfolio").findOne({ _id: "public" });
    res.json({ content: row?.content || null, revision: row?.revision || 0 });
  });
  app.put(`${prefix}/content`, requireAdmin, async (req, res) => {
    const parsed = z
      .object({ content: portfolioSchema, revision: z.number().int().nonnegative() })
      .safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ error: "Check the portfolio fields and media URLs." });
    const { content, revision } = parsed.data;
    const row = await db.collection("portfolio").findOne({ _id: "public" });
    if ((row?.revision || 0) !== revision)
      return res
        .status(409)
        .json({ error: "This portfolio changed in another tab. Reload before saving." });
    if (!row) {
      try {
        await db
          .collection("portfolio")
          .insertOne({ _id: "public", content, revision: 1, updatedAt: new Date() });
      } catch (error) {
        if (error.code === 11000) return res.status(409).json({ error: "Reload before saving." });
        throw error;
      }
    } else {
      const result = await db
        .collection("portfolio")
        .updateOne(
          { _id: "public", revision },
          { $set: { content, updatedAt: new Date() }, $inc: { revision: 1 } },
        );
      if (!result.modifiedCount) return res.status(409).json({ error: "Reload before saving." });
    }
    res.json({ content, revision: revision + 1 });
  });
  app.get(`${prefix}/media`, requireAdmin, async (_req, res) => {
    const rows = await db
      .collection("media")
      .find({}, { projection: { _id: 0, id: 1, url: 1, name: 1, type: 1 } })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();
    res.json({ media: rows });
  });
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
  });
  app.post(`${prefix}/media`, requireAdmin, upload.single("file"), async (req, res) => {
    if (!mediaProvider)
      return res
        .status(503)
        .json({ error: "Cloudinary uploads are not configured on Railway yet." });
    const file = req.file;
    const type = file && detectMedia(file.buffer, file.mimetype);
    if (!file || !type)
      return res.status(400).json({ error: "Choose a valid JPG, PNG, WebP, PDF or MP4 file." });
    const id = randomUUID();
    const asset = await mediaProvider.upload(file.buffer, { id, type, mime: file.mimetype });
    const media = {
      id,
      url: asset.url,
      name: file.originalname.slice(0, 150),
      type,
      publicId: asset.publicId,
      createdAt: new Date(),
    };
    await db.collection("media").insertOne(media);
    res.status(201).json({ media: { id, url: media.url, name: media.name, type } });
  });
  app.delete(`${prefix}/media/:id`, requireAdmin, async (req, res) => {
    const row = await db.collection("media").findOne({ id: req.params.id });
    if (!row) return res.status(404).json({ error: "File not found." });
    const published = await db.collection("portfolio").findOne({ _id: "public" });
    if (
      published &&
      [
        published.content.resumeUrl,
        published.content.portraitUrl,
        published.content.projectImageUrl,
        published.content.projectVideoUrl,
      ].includes(row.url)
    )
      return res
        .status(409)
        .json({ error: "Remove this file from your portfolio and save before deleting it." });
    if (!mediaProvider) return res.status(503).json({ error: "Cloudinary is not configured." });
    await mediaProvider.remove(row.publicId, row.type);
    await db.collection("media").deleteOne({ id: row.id });
    res.json({ ok: true });
  });
  app.use(prefix, (error, _req, res, _next) => {
    if (error instanceof multer.MulterError)
      return res.status(400).json({ error: "Choose one file smaller than 20 MB." });
    if (error.type === "entity.parse.failed")
      return res.status(400).json({ error: "Invalid request." });
    console.error("Admin API failure:", error.name);
    res.status(500).json({ error: "The request could not be completed. Try again." });
  });
  return app;
}
export async function initializeDatabase(db) {
  await db.collection("accounts").createIndex({ email: 1 }, { unique: true });
  await db.collection("user_roles").createIndex({ accountId: 1, role: 1 }, { unique: true });
  await db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await db.collection("sessions").createIndex({ tokenHash: 1 }, { unique: true });
  await db.collection("media").createIndex({ id: 1 }, { unique: true });
}
