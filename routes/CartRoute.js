// import express from "express";
// import {
//   addToCart,
//   clearCart,
//   deleteCartItem,
//   getCart,
//   updateCartItem,
// } from "../controllers/CartController.js";

// import authMiddleWare from "../middleware/Auth.js";

// const router = express.Router();
// router.route("/").get(authMiddleWare, getCart).post(authMiddleWare, addToCart);

// router.post("/clear", authMiddleWare, clearCart);

// router
//   .route("/:id")
//   .put(authMiddleWare, updateCartItem)
//   .delete(authMiddleWare, deleteCartItem);

// export default router;

import express from "express";
import {
  addToCart,
  clearCart,
  deleteCartItem,
  getCart,
  updateCartItem,
} from "../controllers/CartController.js";

import authMiddleware from "../middleware/Auth.js";

const router = express.Router();

router.route("/")
  .get(authMiddleware, getCart)
  .post(authMiddleware, addToCart);

router.post("/clear", authMiddleware, clearCart);

router
  .route("/:id")
  .put(authMiddleware, updateCartItem)
  .delete(authMiddleware, deleteCartItem);

export default router;
