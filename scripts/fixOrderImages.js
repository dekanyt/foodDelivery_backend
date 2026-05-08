import path from "path";
import fs from "fs";
import mongoose from "mongoose";
import { connecDB } from "../config/Db.js";
import Order from "../model/OrderModel.js";
import { Item } from "../model/ItemModel.js";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// Usage: node fixOrderImages.js [--apply]
// Default: dry-run (shows planned updates). Add --apply to perform changes.

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, "..");
const uploadsDir = path.join(projectRoot, "uploads");

// Load .env from backend folder so DBURL and other vars are available when running this script directly
dotenv.config({ path: path.join(projectRoot, ".env") });

const applyChanges = process.argv.includes("--apply");

function normalizeName(s) {
  return (s || "").toString().toLowerCase().replace(/[^a-z0-9]/g, "");
}

async function main() {
  await connecDB();

  // collect upload filenames
  const uploadFiles = fs.existsSync(uploadsDir) ? fs.readdirSync(uploadsDir) : [];
  const uploadMap = new Map();
  for (const f of uploadFiles) {
    const key = normalizeName(f.replace(path.extname(f), ""));
    uploadMap.set(key, f);
  }

  // Load items to map by normalized name
  const items = await Item.find();
  const itemMap = new Map();
  for (const it of items) {
    const key = normalizeName(it.name);
    if (!itemMap.has(key)) itemMap.set(key, it);
  }

  const orders = await Order.find();
  let planned = 0;
  const changes = [];

  for (const order of orders) {
    let orderChanged = false;
    const updatedItems = order.items.map((it) => {
      // handle both flattened and nested shapes; here order.items is expected to have {name, imageUrl, price, quantity}
      const name = it.name || (it.item && it.item.name) || "";
      const curImg = it.imageUrl || (it.item && it.item.imageUrl) || "";
      const currentIsDefault = !curImg || curImg.includes("default") || curImg.trim() === "";

      if (!currentIsDefault) return it; // skip if already has custom image

      const key = normalizeName(name);
      let newRel = null;

      // 1) prefer Item doc mapping
      const matchedItem = itemMap.get(key);
      if (matchedItem && matchedItem.imageUrl) {
        newRel = matchedItem.imageUrl.startsWith("/") ? matchedItem.imageUrl : "/" + matchedItem.imageUrl;
      }

      // 2) fallback: try uploads filename match
      if (!newRel && uploadMap.has(key)) {
        newRel = "/uploads/" + uploadMap.get(key);
      }

      if (newRel) {
        planned++;
        orderChanged = true;
        changes.push({ orderId: order._id.toString(), name, from: curImg, to: newRel });
        // apply in-memory
        const newIt = { ...it };
        newIt.imageUrl = newRel;
        return newIt;
      }

      return it;
    });

    if (orderChanged && applyChanges) {
      order.items = updatedItems;
      // persist
      await order.save();
    }
  }

  console.log("\nfixOrderImages: dry-run?", !applyChanges);
  console.log(`Total orders scanned: ${orders.length}`);
  console.log(`Planned item image updates: ${planned}\n`);

  if (changes.length > 0) {
    console.log("Sample planned updates (first 50):");
    changes.slice(0, 50).forEach((c) => {
      console.log(`Order ${c.orderId}: '${c.name}' -> ${c.to} (was: ${c.from})`);
    });
  } else {
    console.log("No updates planned.");
  }

  if (!applyChanges) {
    console.log("\nRun with --apply to apply the planned updates (this will modify orders in DB).");
  } else {
    console.log("\nApplied updates to DB.");
  }

  process.exit(0);
}

main().catch((err) => {
  console.error("fixOrderImages error:", err);
  process.exit(1);
});
