#!/usr/bin/env node
import dotenv from 'dotenv';
dotenv.config();

import { connecDB } from '../config/Db.js';
import { Item } from '../model/ItemModel.js';
import Order from '../model/OrderModel.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const projectRoot = process.cwd();
const frontendAssetsDir = path.join(projectRoot, '..', 'frontend', 'src', 'assets');
const backendUploadsDir = path.join(projectRoot, 'uploads');

async function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const run = async () => {
  await connecDB();
  console.log('Connected to DB');

  await ensureDir(backendUploadsDir);

  // list png/jpg/svg files in frontend assets
  const files = fs.readdirSync(frontendAssetsDir).filter(f => /\.(png|jpg|jpeg|svg)$/i.test(f));
  console.log(`Found ${files.length} assets in frontend assets`);

  let copied = 0;
  for (const file of files) {
    const src = path.join(frontendAssetsDir, file);
    const dest = path.join(backendUploadsDir, file);
    if (!fs.existsSync(dest)) {
      try {
        fs.copyFileSync(src, dest);
        copied++;
      } catch (err) {
        console.error('Copy failed for', file, err.message);
      }
    }
  }
  console.log(`Copied ${copied} new files to backend uploads`);

  // For each file, map to Item by name (strip extension)
  const items = await Item.find();
  const nameToItem = new Map(items.map(it => [it.name?.toLowerCase().trim(), it]));

  let itemsCreated = 0, itemsUpdated = 0, ordersUpdated = 0;

  for (const file of files) {
    const base = path.parse(file).name; // e.g., AvocadoToast
    // try several name variants: with spaces, kebab, title case
    const candidates = [
      base,
      base.replace(/([A-Z])/g, ' $1').trim(),
      base.replace(/[-_]/g, ' '),
      base.toLowerCase(),
      base.toLowerCase().replace(/[-_]/g, ' ')
    ].map(s => s.toLowerCase().trim());

    // find existing item by name match
    let found = null;
    for (const c of candidates) {
      if (nameToItem.has(c)) {
        found = nameToItem.get(c);
        break;
      }
    }

    const backendPath = `/uploads/${file}`;
    if (found) {
      // update imageUrl if different
      if (found.imageUrl !== backendPath) {
        found.imageUrl = backendPath;
        await found.save();
        itemsUpdated++;
      }
    } else {
      // create item doc minimally so orders can reference it
      const created = await Item.create({
        name: candidates[0] || base,
        description: 'Imported from frontend assets',
        category: 'Imported',
        price: 0,
        imageUrl: backendPath,
        total: 0
      });
      nameToItem.set((created.name || '').toLowerCase().trim(), created);
      itemsCreated++;
    }
  }

  // Update orders: for orders with items whose name matches newly updated/created items, set imageUrl to backend path
  const orders = await Order.find();
  for (const o of orders) {
    let changed = false;
    const newItems = o.items.map(it => {
      // handle nested shapes
      const name = it?.item?.name || it?.name;
      if (!name) return it;
      const key = name.toLowerCase().trim();
      const matched = nameToItem.get(key);
      if (matched) {
        const backendPath = matched.imageUrl;
        if (it.item) {
          if (it.item.imageUrl !== backendPath) {
            changed = true;
            return { ...it, item: { ...it.item, imageUrl: backendPath } };
          }
          return it;
        } else {
          if (it.imageUrl !== backendPath) {
            changed = true;
            return { ...it, imageUrl: backendPath };
          }
          return it;
        }
      }
      return it;
    });

    if (changed) {
      await Order.updateOne({ _id: o._id }, { $set: { items: newItems } });
      ordersUpdated++;
    }
  }

  console.log(`Items created: ${itemsCreated}, items updated: ${itemsUpdated}, orders updated: ${ordersUpdated}`);
  process.exit(0);
};

run().catch(err => { console.error(err); process.exit(1); });
