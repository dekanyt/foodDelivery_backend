import { connecDB } from "../config/Db.js";
import Order from "../model/OrderModel.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "..", ".env") });

function isAbsoluteUrl(u) {
  return typeof u === "string" && (u.startsWith("http://") || u.startsWith("https://"));
}

function buildUrl(u) {
  if (isAbsoluteUrl(u)) return u;
  if (!u) return null;
  const p = u.startsWith("/") ? u : "/" + u;
  return `http://localhost:${process.env.PORT || 8000}${p}`;
}

async function head(url) {
  try {
    const res = await fetch(url, { method: "HEAD", redirect: "manual" });
    return res.status;
  } catch (err) {
    return null;
  }
}

async function main() {
  await connecDB();
  const orders = await Order.find().sort({ createdAt: -1 }).limit(200).lean();
  console.log(`Diagnosing ${orders.length} orders...`);

  for (const o of orders) {
    console.log(`\nOrder ${o._id} | status:${o.status} | paymentStatus:${o.paymentStatus} | sessionId:${o.sessionId || '<none>'}`);
    for (const it of o.items) {
      const name = it.name || (it.item && it.item.name) || "<unknown>";
      const raw = (it.imageUrl || (it.item && it.item.imageUrl) || "").toString();
      const url = buildUrl(raw);
      let status = "n/a";
      if (url) {
        status = await head(url);
      }
      console.log(` - Item: '${name}' | img: '${raw}' | url: '${url}' | http_status: ${status}`);
    }
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
