#!/usr/bin/env node
import dotenv from "dotenv";
dotenv.config();

import { connecDB } from "../config/Db.js";
import Order from "../model/OrderModel.js";
import { Item } from "../model/ItemModel.js";
import { normalizeImageUrl, fileExistsInUploads } from "../utils/imageHelpers.js";
import path from "path";

const projectRoot = path.join(process.cwd());

const run = async () => {
  await connecDB();
  console.log("Connected to DB. Starting normalization...");

  // Normalize Items
  const items = await Item.find();
  for (const it of items) {
    const original = it.imageUrl;
    const normalized = normalizeImageUrl(original);
    if (original !== normalized) {
      console.log(`Updating Item ${it._id}: ${original} -> ${normalized}`);
      it.imageUrl = normalized;
      await it.save();
    } else {
      // ensure file exists; if not, set fallback
      if (!fileExistsInUploads(projectRoot, normalized)) {
        console.log(`Item ${it._id} image file missing: ${normalized}. Setting fallback.`);
        it.imageUrl = "/uploads/default.svg";
        await it.save();
      }
    }
  }

  // Normalize Orders (handle both shapes: items[] or items[].item)
  const orders = await Order.find();
  for (const o of orders) {
    let changed = false;
    const newItems = o.items.map((it) => {
      // two possible shapes: { name, price, quantity, imageUrl } OR { item: { name, price, imageUrl }, quantity }
      if (it.item) {
        const original = it.item.imageUrl;
        const normalized = normalizeImageUrl(original);
        let final = normalized;
        if (!fileExistsInUploads(projectRoot, normalized)) {
          console.log(`Order ${o._id} nested item image missing: ${normalized}. Using fallback.`);
        final = "/uploads/default.svg";
        }
        if (original !== final) changed = true;
        return { ...it, item: { ...it.item, imageUrl: final } };
      } else {
        const original = it.imageUrl;
        const normalized = normalizeImageUrl(original);
        let final = normalized;
        if (!fileExistsInUploads(projectRoot, normalized)) {
          console.log(`Order ${o._id} item image missing: ${normalized}. Using fallback.`);
        final = "/uploads/default.svg";
        }
        if (original !== final) changed = true;
        return { ...it, imageUrl: final };
      }
    });

    if (changed) {
      // use updateOne to avoid validation errors from mismatched shapes
      await Order.updateOne({ _id: o._id }, { $set: { items: newItems } });
      console.log(`Order ${o._id} updated.`);
    }
  }

  console.log("Normalization complete.");
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
