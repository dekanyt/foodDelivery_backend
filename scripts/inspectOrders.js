import { connecDB } from "../config/Db.js";
import Order from "../model/OrderModel.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "..", "uploads");

// load backend .env so DBURL is available when running script directly
dotenv.config({ path: path.join(__dirname, "..", ".env") });

function isAbsoluteUrl(u) {
  return typeof u === "string" && (u.startsWith("http://") || u.startsWith("https://"));
}

function normalizeRel(u) {
  if (!u) return null;
  if (u.startsWith("/")) return u.slice(1);
  return u;
}

async function main() {
  await connecDB();
  const orders = await Order.find().sort({ createdAt: -1 }).limit(200);
  console.log(`Found ${orders.length} orders (showing up to 200).`);
  let total = 0;
  let missingFiles = 0;
  for (const o of orders) {
    for (const it of o.items) {
      total++;
      const name = it.name || (it.item && it.item.name) || "<unknown>";
      const img = (it.imageUrl || (it.item && it.item.imageUrl) || "").toString();
      const absolute = isAbsoluteUrl(img);
      let exists = false;
      if (!absolute && img) {
        const rel = normalizeRel(img.includes("/uploads/") ? img.split("/uploads/").pop() : img);
        const absPath = path.join(uploadsDir, rel || "");
        exists = fs.existsSync(absPath);
      }

      if (!absolute && img && !exists) missingFiles++;

      console.log(`Order ${o._id} | Item: '${name}' | img: '${img}' | absolute: ${absolute} | fileExists: ${exists}`);
    }
  }

  console.log(`\nSummary: total items checked: ${total}, missing referenced files (relative paths): ${missingFiles}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
