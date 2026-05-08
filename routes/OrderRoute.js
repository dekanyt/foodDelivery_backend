// import express from "express";
// import upload from "../middleware/uploadImage.js";
// import authMiddleWare from "../middleware/auth.js";
// import {
//   createOrder,
//   confirmPayment,
//   getOrder,
//   getAllOrders,
//   getOrderById,
//   updateOrder,
//   updateAnyOrder,
// } from "../controllers/OrderController.js";

// const router = express.Router();

// // ✅ Image upload route (protected)
// router.post("/upload", authMiddleWare, upload.single("image"), (req, res) => {
//   if (!req.file) return res.status(400).json({ message: "No file uploaded" });
//   const imageUrl = `/uploads/${req.file.filename}`;
//   res.status(200).json({ imageUrl });
// });

// // ✅ Create Order
// router.post("/", authMiddleWare, upload.single("image"), createOrder);

// // ✅ Confirm Payment
// router.get("/confirm", confirmPayment);

// // ✅ User Orders
// router.get("/", authMiddleWare, getOrder);

// // ✅ Admin Routes
// router.get("/all", getAllOrders);
// router.get("/:id", getOrderById);
// router.put("/:id", updateOrder);
// router.put("/admin/:id", updateAnyOrder);

// export default router;
// backend/middleware/uploadImage.js

import express from "express";
import upload from "../middleware/uploadImage.js";
import authMiddleware from "../middleware/Auth.js"; // ✅ consistent
import optionalAuth from "../middleware/OptionalAuth.js";
import {
  createOrder,
  confirmPayment,
  getOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  updateAnyOrder,
} from "../controllers/OrderController.js";

const router = express.Router();

// ✅ Upload image
router.post("/upload", authMiddleware, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  const imageUrl = `/uploads/${req.file.filename}`;
  res.status(200).json({ imageUrl });
});

// ✅ Create order (allow guest checkout — optional auth)
router.post("/", optionalAuth, upload.single("image"), createOrder);

// ✅ Confirm payment (optional auth — allow Stripe redirect without forcing login)
router.get("/confirm", optionalAuth, confirmPayment);

// ✅ User orders
router.get("/", authMiddleware, getOrder);

// ✅ Admin routes
router.get("/all", getAllOrders);
router.get("/:id", getOrderById);
router.put("/:id", updateOrder);
router.put("/admin/:id", updateAnyOrder);

export default router;
