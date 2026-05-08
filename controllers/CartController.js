// import asyncHandler from "express-async-handler";
// import { CartItem } from "../model/CartModel.js";
// import { Item } from "../model/ItemModel.js";
// // Get Cart
// export const getCart = asyncHandler(async (req, res) => {
//   const items = await CartItem.find({ user: req.user._id }).populate("item");

//   const formatted = items.map((ci) => ({
//     _id: ci._id.toString(),
//     item: ci.item,
//     quantity: ci.quantity,
//   }));

//   res.json(formatted);
// });

// // Add to Cart
// export const addToCart = asyncHandler(async (req, res) => {
//   const { itemId, quantity } = req.body;
//   if (!itemId || typeof quantity !== "number") {
//     res.status(400);
//     throw new Error("itemId and quantity are required");
//   }

//   let cartItem = await CartItem.findOne({ user: req.user._id, item: itemId });

//   if (cartItem) {
//     cartItem.quantity = Math.max(1, cartItem.quantity + quantity);

//     if (cartItem.quantity < 1) {
//       await cartItem.remove();
//       return res.json({
//         _id: cartItem._id.toString(),
//         item: cartItem.item,
//         quantity: 0,
//       });
//     }

//     await cartItem.save();
//     await cartItem.populate("item");
//     return res.status(200).json({
//       _id: cartItem._id.toString(),
//       item: cartItem.item,
//       quantity: cartItem.quantity,
//     });
//   }

//   cartItem = await CartItem.create({
//     user: req.user._id,
//     item: itemId,
//     quantity,
//   });

//   await cartItem.populate("item");

//   res.status(201).json({
//     _id: cartItem._id.toString(),
//     item: cartItem.item,
//     quantity: cartItem.quantity,
//   });
// });

// // Update Cart Item
// export const updateCartItem = asyncHandler(async (req, res) => {
//   const { quantity } = req.body;

//   const cartItem = await CartItem.findOne({
//     _id: req.params.id,
//     user: req.user._id,
//   });
//   if (!cartItem) {
//     res.status(404);
//     throw new Error("Cart item not found");
//   }

//   cartItem.quantity = Math.max(1, quantity);
//   await cartItem.save();
//   await cartItem.populate("item");

//   res.json({
//     _id: cartItem._id.toString(),
//     item: cartItem.item,
//     quantity: cartItem.quantity,
//   });
// });

// // Delete Cart Item
// export const deleteCartItem = asyncHandler(async (req, res) => {
//   const cartItem = await CartItem.findOne({
//     _id: req.params.id,
//     user: req.user._id,
//   });
//   if (!cartItem) {
//     res.status(404);
//     throw new Error("Cart item not found");
//   }

//   await cartItem.deleteOne();
//   res.json({ _id: req.params.id });
// });

// // Clear Cart
// export const clearCart = asyncHandler(async (req, res) => {
//   await CartItem.deleteMany({ user: req.user._id });
//   res.json({ message: "Cart Cleared" });
// });
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import { CartItem } from "../model/CartModel.js";
import { Item } from "../model/ItemModel.js";

// 🛒 Get Cart
export const getCart = asyncHandler(async (req, res) => {
  const items = await CartItem.find({ user: req.user._id }).populate("item");

  const formatted = items.map((ci) => ({
    _id: ci._id.toString(),
    item: ci.item,
    quantity: ci.quantity,
  }));

  res.json(formatted);
});

// ➕ Add to Cart
export const addToCart = asyncHandler(async (req, res) => {
  const { itemId, quantity = 1 } = req.body;

  if (!itemId) {
    res.status(400);
    throw new Error("itemId is required");
  }

  // ✅ Validate ObjectId (Prevents CastError)
  if (!mongoose.Types.ObjectId.isValid(itemId)) {
    console.warn(`⚠️ Skipping invalid ObjectId: ${itemId}`);
    return res
      .status(400)
      .json({ message: `Invalid itemId format: ${itemId}` });
  }

  // Check if item exists in DB
  const item = await Item.findById(itemId);
  if (!item) {
    res.status(404);
    throw new Error("Item not found");
  }

  // Check if cart item already exists
  let cartItem = await CartItem.findOne({ user: req.user._id, item: itemId });

  if (cartItem) {
    cartItem.quantity = Math.max(1, cartItem.quantity + quantity);

    if (cartItem.quantity < 1) {
      await cartItem.remove();
      return res.json({
        _id: cartItem._id.toString(),
        item: cartItem.item,
        quantity: 0,
      });
    }

    await cartItem.save();
    await cartItem.populate("item");
    return res.status(200).json({
      _id: cartItem._id.toString(),
      item: cartItem.item,
      quantity: cartItem.quantity,
    });
  }

  // Otherwise, create a new one
  cartItem = await CartItem.create({
    user: req.user._id,
    item: itemId,
    quantity,
  });

  await cartItem.populate("item");

  res.status(201).json({
    _id: cartItem._id.toString(),
    item: cartItem.item,
    quantity: cartItem.quantity,
  });
});

// 🔁 Update Cart Item
export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;

  const cartItem = await CartItem.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!cartItem) {
    res.status(404);
    throw new Error("Cart item not found");
  }

  cartItem.quantity = Math.max(1, quantity);
  await cartItem.save();
  await cartItem.populate("item");

  res.json({
    _id: cartItem._id.toString(),
    item: cartItem.item,
    quantity: cartItem.quantity,
  });
});

// ❌ Delete Cart Item
export const deleteCartItem = asyncHandler(async (req, res) => {
  const cartItem = await CartItem.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!cartItem) {
    res.status(404);
    throw new Error("Cart item not found");
  }

  await cartItem.deleteOne();
  res.json({ _id: req.params.id });
});

// 🧹 Clear Cart
export const clearCart = asyncHandler(async (req, res) => {
  await CartItem.deleteMany({ user: req.user._id });
  res.json({ message: "Cart Cleared" });
});
