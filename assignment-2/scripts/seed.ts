import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../src/models/User";
import Product from "../src/models/Product";

// Load .env.local if MONGODB_URI isn't already set
const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (!process.env.MONGODB_URI && fs.existsSync(envLocalPath)) {
  const lines = fs.readFileSync(envLocalPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex > 0) {
      const key = trimmed.slice(0, eqIndex).trim();
      const val = trimmed.slice(eqIndex + 1).trim();
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment or .env.local");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  // 1. Seed Admin and Test Customer
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const userPassword = await bcrypt.hash("User@123", 10);

  await User.findOneAndUpdate(
    { email: "admin@novacart.com" },
    {
      name: "Admin User",
      email: "admin@novacart.com",
      password: adminPassword,
      role: "ADMIN",
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: "user@novacart.com" },
    {
      name: "Demo Customer",
      email: "user@novacart.com",
      password: userPassword,
      role: "USER",
    },
    { upsert: true, new: true }
  );

  console.log("Seeded admin (admin@novacart.com / Admin@123) and user (user@novacart.com / User@123)");

  // 2. Seed Products from scripts/product.json
  const jsonPath = path.resolve(process.cwd(), "scripts/product.json");
  const raw = fs.readFileSync(jsonPath, "utf-8");
  const products = JSON.parse(raw);

  let inserted = 0;
  for (const item of products) {
    const existing = await Product.findOne({ name: item.name });
    if (!existing) {
      await Product.create({
        ...item,
        rating: 4.5,
        numReviews: 0,
        isActive: true,
      });
      inserted++;
    }
  }

  console.log(`Seeded ${inserted} new products (${products.length} total in product.json)`);
  await mongoose.disconnect();
  console.log("Seed complete.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
