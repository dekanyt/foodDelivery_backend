// import mongoose from "mongoose";

// const orderItemSchema = new mongoose.Schema({
//   name: { type: String, required: true },
//   price: { type: Number, required: true },
//   quantity: { type: Number, required: true },
//   imageUrl: { type: String, default: "/uploads/default.png" }, // ✅ added
// });

// const orderSchema = new mongoose.Schema(
//   {
//     user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//     firstName: String,
//     lastName: String,
//     phone: String,
//     email: String,
//     address: String,
//     city: String,
//     zipCode: String,
//     paymentMethod: { type: String, required: true },
//     subtotal: Number,
//     tax: Number,
//     total: Number,
//     paymentStatus: { type: String, default: "pending" },
//     items: [orderItemSchema], // ✅ store all item info including imageUrl
//   },
//   { timestamps: true }
// );

// export const Order = mongoose.model("Order", orderSchema);
import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  imageUrl: { type: String, default: "/uploads/default.svg" },
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    firstName: String,
    lastName: String,
    phone: String,
    email: String,
    address: String,
    city: String,
    zipCode: String,
    paymentMethod: { type: String, required: true },
    subtotal: Number,
    tax: Number,
    total: Number,
    paymentStatus: { type: String, default: "pending" },
    items: [orderItemSchema],
    status: { type: String, default: "processing" },
    sessionId: String,
    transactionId: String,
  },
  { timestamps: true }
);

// ✅ default export (fixes the import error)
export default mongoose.model("Order", orderSchema);
