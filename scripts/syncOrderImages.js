#!/usr/bin/env node
import dotenv from "dotenv";
dotenv.config();

import { connecDB } from "../config/Db.js";
import Order from "../model/OrderModel.js";
import { Item } from "../model/ItemModel.js";

const run = async () => {
  await connecDB();
  console.log("Connected to DB. Starting order-image sync...");

  const orders = await Order.find();
  let updatedCount = 0;

  for (const o of orders) {
    let changed = false;
    const newItems = await Promise.all(
      o.items.map(async (it) => {
        // handle both shapes
        if (it.item && it.item.name) {
          const name = it.item.name;
          const found = await Item.findOne({ name });
          if (found && found.imageUrl && found.imageUrl !== it.item.imageUrl) {
            console.log(`Order ${o._id}: updating nested item '${name}' image`);
            changed = true;
            return { ...it, item: { ...it.item, imageUrl: found.imageUrl } };
          }
          return it;
        } else if (it.name) {
          const name = it.name;
          const found = await Item.findOne({ name });
          if (found && found.imageUrl && found.imageUrl !== it.imageUrl) {
            console.log(`Order ${o._id}: updating item '${name}' image`);
            changed = true;
            return { ...it, imageUrl: found.imageUrl };
          }
          return it;
        }
        return it;
      })
    );

    if (changed) {
      await Order.updateOne({ _id: o._id }, { $set: { items: newItems } });
      updatedCount++;
    }
  }

  console.log(`Sync complete. Orders updated: ${updatedCount}`);
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
