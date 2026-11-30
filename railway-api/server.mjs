import { MongoClient } from "mongodb";
import { spawn } from "node:child_process";
import { v2 as cloudinary } from "cloudinary";
import { createProxyMiddleware } from "http-proxy-middleware";
import { createApp, initializeDatabase } from "./app.mjs";
const { MONGODB_URI, APP_ORIGIN, CLOUDINARY_URL } = process.env;
if (!MONGODB_URI || !APP_ORIGIN)
  throw new Error("Set MONGODB_URI and APP_ORIGIN on Railway before starting.");
if (new URL(APP_ORIGIN).origin !== APP_ORIGIN)
  throw new Error("APP_ORIGIN must be an exact origin without a trailing slash.");
// Run the built TanStack/Nitro frontend beside the API in this single Railway service.
const frontend = spawn(process.execPath, [".output/server/index.mjs"], {
  env: {
    ...process.env,
    PORT: "3001",
    HOST: "127.0.0.1",
    NITRO_PORT: "3001",
    NITRO_HOST: "127.0.0.1",
  },
  stdio: "inherit",
});
frontend.on("exit", (code) => {
  if (code && code !== 0) process.exit(code);
});
let frontendReady = false;
for (let attempt = 0; attempt < 60; attempt += 1) {
  try {
    const response = await fetch("http://127.0.0.1:3001/");
    if (response.status < 500) {
      frontendReady = true;
      break;
    }
  } catch {
    /* Wait for the Node/Nitro frontend to bind its local port. */
  }
  await new Promise((resolve) => setTimeout(resolve, 500));
}
if (!frontendReady)
  throw new Error("The built frontend did not start on port 3001. Check the Railway build logs.");
const client = await MongoClient.connect(MONGODB_URI);
const db = client.db();
await initializeDatabase(db);
let mediaProvider;
if (CLOUDINARY_URL) {
  cloudinary.config({ secure: true });
  mediaProvider = {
    upload: (buffer, { id, type }) =>
      new Promise((resolve, reject) => {
        const publicId = `portfolio/${id}${type === "raw" ? ".pdf" : ""}`;
        cloudinary.uploader
          .upload_stream({ resource_type: type, public_id: publicId }, (error, result) =>
            error || !result
              ? reject(error || new Error("Upload failed"))
              : resolve({ url: result.secure_url, publicId: result.public_id }),
          )
          .end(buffer);
      }),
    remove: (publicId, type) =>
      cloudinary.uploader.destroy(publicId, { resource_type: type, invalidate: true }),
  };
}
const app = createApp({
  db,
  origin: APP_ORIGIN,
  production: process.env.NODE_ENV !== "development",
  mediaProvider,
});
app.get("/health", (_req, res) => res.json({ ok: true }));
app.use(createProxyMiddleware({ target: "http://127.0.0.1:3001", changeOrigin: false, ws: true }));
const server = app.listen(Number(process.env.PORT || 8080), "0.0.0.0", () =>
  console.log("Portfolio gateway ready"),
);
const shutdown = async () => {
  server.close();
  frontend.kill("SIGTERM");
  await client.close();
  process.exit(0);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
