import { MongoClient } from "mongodb";
import { auth } from "../src/lib/auth";

async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const phone = process.env.ADMIN_PHONE;

  if (!email || !password || !phone) {
    throw new Error("Add ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_PHONE to .env.local");
  }

  const client = new MongoClient(process.env.MONGODB_URI!);
  const users = client.db("smart_waste").collection("user");

  if (await users.findOne({ email })) {
    console.log("A user with this email already exists. Nothing changed.");
    return;
  }

  // Better Auth creates the user, so the password is hashed
  await auth.api.signUpEmail({
    body: { name: "Admin", email, password, phone },
  });

  await users.updateOne({ email }, { $set: { role: "admin" } });
  console.log("Admin created:", email);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });