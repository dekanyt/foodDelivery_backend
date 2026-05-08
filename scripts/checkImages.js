#!/usr/bin/env node
import dotenv from "dotenv";
dotenv.config();

import { connecDB } from "../config/Db.js";
import Order from "../model/OrderModel.js";
import { Item } from "../model/ItemModel.js";

const run = async () => {
  await connecDB();
  console.log("Connected to DB. Fetching items and recent orders...");

  const items = await Item.find().select('name imageUrl').sort({ createdAt: -1 }).limit(50);
  console.log('\n=== Items (latest 50) ===');
  items.forEach((it) => console.log(`${it._id} | ${it.name} | ${it.imageUrl}`));

  const orders = await Order.find().sort({ createdAt: -1 }).limit(20);
  console.log('\n=== Orders (latest 20) ===');
  for (const o of orders) {
    console.log(`Order ${o._id} (user ${o.user}) createdAt=${o.createdAt}`);
    o.items.forEach((it, idx) => {
      if (it.item) {
        console.log(`  [${idx}] nested.item -> name=${it.item.name} imageUrl=${it.item.imageUrl}`);
      } else {
        console.log(`  [${idx}] item -> name=${it.name} imageUrl=${it.imageUrl}`);
      }
    });
  }

  process.exit(0);
};

run().catch((err) => { console.error(err); process.exit(1); });
