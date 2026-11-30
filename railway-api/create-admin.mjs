import { MongoClient } from "mongodb";
import { hashPassword } from "./security.mjs";
import { initializeDatabase } from "./app.mjs";
const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (
  !MONGODB_URI ||
  !ADMIN_EMAIL ||
  !ADMIN_PASSWORD ||
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ADMIN_EMAIL) ||
  ADMIN_PASSWORD.length < 12 ||
  ADMIN_PASSWORD.length > 256
)
  throw new Error("Set MONGODB_URI, ADMIN_EMAIL and an ADMIN_PASSWORD of 12–256 characters.");
const client = await MongoClient.connect(MONGODB_URI);
try {
  const db = client.db();
  await initializeDatabase(db);
  const email = ADMIN_EMAIL.toLowerCase();
  await db
    .collection("accounts")
    .updateOne(
      { email },
      { $set: { passwordHash: await hashPassword(ADMIN_PASSWORD), enabled: true } },
      { upsert: true },
    );
  const account = await db.collection("accounts").findOne({ email });
  if (!account) throw new Error("Account creation failed");
  await db
    .collection("user_roles")
    .updateOne(
      { accountId: account._id, role: "admin" },
      { $setOnInsert: { accountId: account._id, role: "admin" } },
      { upsert: true },
    );
  await db.collection("sessions").deleteMany({ accountId: account._id });
  console.log(
    "Admin account created or password reset. Remove ADMIN_PASSWORD from Railway variables now.",
  );
} finally {
  await client.close();
}
