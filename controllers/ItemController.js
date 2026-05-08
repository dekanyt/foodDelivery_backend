// import { Item } from "../model/ItemModel.js";

// // Create Item
// export const createItem = async (req, res, next) => {
//   try {
//     const { name, description, category, price, rating, hearts } = req.body;
//     const imageUrl = req.file ? `/uploads/${req.file.filename}` : "";
//     const total = Number(price);

//     const newItem = new Item({
//       name,
//       description,
//       category,
//       price,
//       rating,
//       hearts,
//       imageUrl,
//       total,
//     });

//     const saved = await newItem.save();
//     res.status(201).json(saved);
//   } catch (error) {
//     if (error.code === 11000) {
//       res.status(400).json({ message: "Item Name Already exists" });
//     } else {
//       next(error);
//     }
//   }
// };

// // Get all Items
// export const getItem = async (req, res, next) => {
//   try {
//     const items = await Item.find().sort({ createdAt: -1 });
//     res.json(items);
//   } catch (error) {
//     next(error);
//   }
// };

// // Delete Item
// export const deleteItem = async (req, res, next) => {
//   try {
//     const removed = await Item.findByIdAndDelete(req.params.id);
//     if (!removed) return res.status(404).json({ message: "Item Not Found" });
//     res.status(204).end();
//   } catch (error) {
//     next(error);
//   }
// };

import { Item } from "../model/ItemModel.js";
import path from "path";
import { normalizeImageUrl } from "../utils/imageHelpers.js";

export const createItem = async (req, res, next) => {
  try {
    const { name, description, category, price, rating, hearts } = req.body;

    // Build public image URL for frontend
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
  const normalizedImage = normalizeImageUrl(imageUrl);
    const total = Number(price);

    const newItem = new Item({
      name,
      description,
      category,
      price,
      rating,
      hearts,
      imageUrl: normalizedImage,
      total,
    });

    const saved = await newItem.save();
    res.status(201).json(saved);
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ message: "Item name already exists" });
    } else {
      next(error);
    }
  }
};

// Get all Items
export const getItem = async (req, res, next) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    next(error);
  }
};

// Delete Item
export const deleteItem = async (req, res, next) => {
  try {
    const removed = await Item.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: "Item Not Found" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};
