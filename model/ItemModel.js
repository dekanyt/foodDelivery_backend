// import mongoose from "mongoose";

// const itemSchema = new mongoose.Schema(
//   {
//     name: { type: String, required: true, unique: true },
//     description: { type: String, required: true },
//     category: { type: String, required: true },
//     price: { type: Number, required: true },
//     rating: { type: Number, default: 0 },
//     hearts: { type: Number, default: 0 },
//     total: { type: Number, default: 0 },
//     imageUrl: { type: String },
//   },
//   { timestamps: true }
// );

// // Use named export
// export const Item = mongoose.model("Item", itemSchema);

import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  rating: { type: Number, default: 0 },
  hearts: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  imageUrl: {
    type: String,
    // store relative path (normalized) so frontend can build absolute URL
    default: "/uploads/default.svg",
    required: true,
  },
});

export const Item = mongoose.model("Item", itemSchema);
