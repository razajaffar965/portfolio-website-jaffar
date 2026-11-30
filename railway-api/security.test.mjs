import test from "node:test";
import assert from "node:assert/strict";
import { digest, hashPassword, verifyPassword, detectMedia, isAdmin } from "./security.mjs";

test("password hashes verify only the matching password", async () => {
  const encoded = await hashPassword("a-unique-test-password");
  assert.notEqual(encoded, "a-unique-test-password");
  assert.equal(await verifyPassword("a-unique-test-password", encoded), true);
  assert.equal(await verifyPassword("wrong-password", encoded), false);
  assert.equal(await verifyPassword("anything", "invalid"), false);
});

test("session digest is deterministic", () => {
  assert.equal(digest("session-token"), digest("session-token"));
  assert.notEqual(digest("session-token"), digest("different-token"));
});

test("media detection checks file signatures and MIME types", () => {
  assert.equal(detectMedia(Buffer.from("%PDF-1.7"), "application/pdf"), "raw");
  assert.equal(detectMedia(Buffer.from([0xff, 0xd8, 0xff, 0x00]), "image/jpeg"), "image");
  assert.equal(detectMedia(Buffer.from("not an image"), "image/jpeg"), null);
  assert.equal(
    detectMedia(Buffer.from([0, 0, 0, 0, ...Buffer.from("ftyp")]), "video/mp4"),
    "video",
  );
  assert.equal(detectMedia(Buffer.from([0, 0, 0, 0, ...Buffer.from("ftyp")]), "text/plain"), null);
});

test("only the admin role is treated as administrator", () => {
  assert.equal(isAdmin("admin"), true);
  assert.equal(isAdmin("user"), false);
  assert.equal(isAdmin(undefined), false);
});
