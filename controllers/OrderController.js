// import asyncHandler from "express-async-handler";
// import Order from "../model/OrderModel.js";
// import Stripe from "stripe";
// import dotenv from "dotenv";

// dotenv.config();
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// // ✅ Create Order (handles uploaded or passed images)
// export const createOrder = asyncHandler(async (req, res) => {
//   const {
//     firstName,
//     lastName,
//     phone,
//     email,
//     address,
//     city,
//     zipCode,
//     paymentMethod,
//     subtotal,
//     tax,
//     total,
//     items,
//   } = req.body;

//   // Parse JSON items if frontend sends as string
//   let parsedItems = items;
//   if (typeof items === "string") {
//     try {
//       parsedItems = JSON.parse(items);
//     } catch {
//       return res.status(400).json({ message: "Invalid items format" });
//     }
//   }

//   // Basic validation
//   if (
//     !firstName ||
//     !lastName ||
//     !phone ||
//     !email ||
//     !address ||
//     !city ||
//     !zipCode ||
//     !paymentMethod ||
//     !subtotal ||
//     !total ||
//     !Array.isArray(parsedItems) ||
//     parsedItems.length === 0
//   ) {
//     return res.status(400).json({ message: "All fields are required" });
//   }

//   // ✅ Handle uploaded image (if exists)
//   const uploadedImage = req.file
//     ? `http://localhost:8000/uploads/${req.file.filename}`
//     : null;

//   // ✅ Build full order with guaranteed image
//   const orderData = {
//     user: req.user ? req.user._id : null,
//     firstName,
//     lastName,
//     phone,
//     email,
//     address,
//     city,
//     zipCode,
//     paymentMethod,
//     subtotal,
//     tax,
//     total,
//     paymentStatus: "pending",
//     items: parsedItems.map((i) => ({
//       item: {
//         name: i.name,
//         price: i.price,
//         imageUrl:
//           i.imageUrl && i.imageUrl.trim() !== ""
//             ? i.imageUrl.startsWith("http")
//               ? i.imageUrl
//               : `http://localhost:8000${
//                   i.imageUrl.startsWith("/") ? i.imageUrl : "/" + i.imageUrl
//                 }`
//             : uploadedImage || "http://localhost:8000/uploads/default.png",
//       },
//       quantity: i.quantity,
//     })),
//   };

//   // ✅ Payment handling
//   if (paymentMethod.toLowerCase() === "online") {
//     const lineItems = parsedItems.map((i) => {
//       const productData = { name: i.name };
//       productData.images = [
//         i.imageUrl
//           ? i.imageUrl.startsWith("http")
//             ? i.imageUrl
//             : `http://localhost:8000${
//                 i.imageUrl.startsWith("/") ? i.imageUrl : "/" + i.imageUrl
//               }`
//           : uploadedImage || "http://localhost:8000/uploads/default.png",
//       ];
//       return {
//         price_data: {
//           currency: "inr",
//           product_data: productData,
//           unit_amount: Math.round(i.price * 100),
//         },
//         quantity: i.quantity,
//       };
//     });

//     const session = await stripe.checkout.sessions.create({
//       payment_method_types: ["card"],
//       mode: "payment",
//       line_items: lineItems,
//       customer_email: email,
//       success_url: `http://localhost:5173/checkout?success=true&session_id={CHECKOUT_SESSION_ID}`,
//       cancel_url: `http://localhost:5173/checkout?canceled=true`,
//     });

//     orderData.sessionId = session.id;
//     const order = await Order.create(orderData);

//     return res.status(201).json({
//       message: "Stripe session created successfully",
//       checkoutUrl: session.url,
//       orderId: order._id,
//     });
//   }

//   // ✅ COD order
//   const order = await Order.create(orderData);
//   res.status(201).json({ message: "Order created successfully (COD)", order });
// });

// // Confirm Stripe Payment
// export const confirmPayment = asyncHandler(async (req, res) => {
//   const { session_id } = req.query;
//   if (!session_id) return res.status(400).json({ message: "Session ID required" });

//   const session = await stripe.checkout.sessions.retrieve(session_id);
//   if (session.payment_status !== "paid")
//     return res.status(400).json({ message: "Payment not completed yet" });

//   const order = await Order.findOneAndUpdate(
//     { sessionId: session_id },
//     {
//       paymentStatus: "paid",
//       transactionId: session.payment_intent,
//     },
//     { new: true }
//   );

//   if (!order) return res.status(404).json({ message: "Order not found" });
//   res.status(200).json(order);
// });

// // Get orders for logged-in user
// export const getOrder = asyncHandler(async (req, res) => {
//   const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
//   res.json(orders);
// });

// // Admin: get all orders
// export const getAllOrders = asyncHandler(async (req, res) => {
//   const orders = await Order.find().populate("user", "email firstName lastName");
//   res.json(orders);
// });

// // Get single order
// export const getOrderById = asyncHandler(async (req, res) => {
//   const order = await Order.findById(req.params.id);
//   if (!order) return res.status(404).json({ message: "Order not found" });
//   res.json(order);
// });

// // Update Order (user)
// export const updateOrder = asyncHandler(async (req, res) => {
//   const order = await Order.findById(req.params.id);
//   if (!order) return res.status(404).json({ message: "Order not found" });
//   order.status = req.body.status || order.status;
//   await order.save();
//   res.json(order);
// });

// // Admin: update any order
// export const updateAnyOrder = asyncHandler(async (req, res) => {
//   const order = await Order.findById(req.params.id);
//   if (!order) return res.status(404).json({ message: "Order not found" });
//   Object.assign(order, req.body);
//   await order.save();
//   res.json(order);
// });




import asyncHandler from "express-async-handler";
import Order from "../model/OrderModel.js";
import { normalizeImageUrl } from "../utils/imageHelpers.js";
import Stripe from "stripe";
import dotenv from "dotenv";

dotenv.config();
// Initialize Stripe only if key provided — keeps server startable without the key
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

// ✅ Create Order
export const createOrder = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    phone,
    email,
    address,
    city,
    zipCode,
    paymentMethod,
    subtotal,
    tax,
    total,
    items,
  } = req.body;

  let parsedItems = items;
  if (typeof items === "string") {
    try {
      parsedItems = JSON.parse(items);
    } catch {
      return res.status(400).json({ message: "Invalid items format" });
    }
  }

  if (
    !firstName ||
    !lastName ||
    !phone ||
    !email ||
    !address ||
    !city ||
    !zipCode ||
    !paymentMethod ||
    !subtotal ||
    !total ||
    !Array.isArray(parsedItems) ||
    parsedItems.length === 0
  ) {
    return res.status(400).json({ message: "All fields are required" });
  }

  // store uploaded image as relative path
  const uploadedImage = req.file ? `/uploads/${req.file.filename}` : null;

  // ✅ Flattened items to match schema
  const orderData = {
    user: req.user ? req.user._id : null,
    firstName,
    lastName,
    phone,
    email,
    address,
    city,
    zipCode,
    paymentMethod,
    subtotal,
    tax,
    total,
    paymentStatus: "pending",
    items: parsedItems.map((i) => {
      const raw = i.imageUrl && i.imageUrl.trim() !== "" ? i.imageUrl : uploadedImage;
      const normalized = normalizeImageUrl(raw);
      return {
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        imageUrl: normalized,
      };
    }),
  };

  // ✅ Handle online payments
  if (paymentMethod.toLowerCase() === "online") {
    if (!stripe) {
      return res.status(500).json({ message: "Payment gateway not configured" });
    }
    const lineItems = parsedItems.map((i) => {
      const raw = i.imageUrl && i.imageUrl.trim() !== "" ? i.imageUrl : uploadedImage;
      const normalized = normalizeImageUrl(raw);
      const stripeImage = normalized.startsWith("http")
        ? normalized
        : `http://localhost:8000${normalized}`;

      return {
        price_data: {
          currency: "inr",
          product_data: {
            name: i.name,
            images: [stripeImage],
          },
          unit_amount: Math.round(i.price * 100),
        },
        quantity: i.quantity,
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: lineItems,
      customer_email: email,
      success_url: `http://localhost:5173/checkout?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `http://localhost:5173/checkout?canceled=true`,
    });

    orderData.sessionId = session.id;
    const order = await Order.create(orderData);

    return res.status(201).json({
      message: "Stripe session created successfully",
      checkoutUrl: session.url,
      orderId: order._id,
    });
  }

  // ✅ COD
  const order = await Order.create(orderData);
  res.status(201).json({ message: "Order created successfully (COD)", order });
});

// ✅ Confirm Payment
export const confirmPayment = asyncHandler(async (req, res) => {
  const { session_id } = req.query;
  if (!session_id) return res.status(400).json({ message: "Session ID required" });

  if (!stripe) return res.status(500).json({ message: "Payment gateway not configured" });

  const session = await stripe.checkout.sessions.retrieve(session_id);
  if (session.payment_status !== "paid")
    return res.status(400).json({ message: "Payment not completed yet" });

  const order = await Order.findOneAndUpdate(
    { sessionId: session_id },
    {
      paymentStatus: "paid",
      transactionId: session.payment_intent,
    },
    { new: true }
  );

  if (!order) return res.status(404).json({ message: "Order not found" });
  res.status(200).json(order);
});

// ✅ User Orders
export const getOrder = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

  // reshape to match frontend expectation
  const formatted = orders.map((order) => ({
    ...order.toObject(),
    items: order.items.map((i) => ({
      _id: i._id,
      item: {
        name: i.name,
        price: i.price,
        imageUrl: i.imageUrl,
      },
      quantity: i.quantity,
    })),
  }));

  res.json(formatted);
});

// ✅ Admin get all
export const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate("user", "email firstName lastName");
  res.json(orders);
});

// ✅ Single Order
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
});

// ✅ Update Order (user)
export const updateOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  order.status = req.body.status || order.status;
  await order.save();
  res.json(order);
});

// ✅ Admin Update Any
export const updateAnyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  // Keep track of previous status to detect transition to 'delivered'
  const prevStatus = order.status;

  // Apply updates from admin
  Object.assign(order, req.body);

  // If admin marked the order as delivered, and payment method is COD
  // then treat it as paid (so frontend MyOrder shows Completed)
  const newStatus = (req.body.status || order.status || "").toString().toLowerCase();
  const paymentMethod = (order.paymentMethod || "").toString().toLowerCase();
  if (newStatus === "delivered" && paymentMethod === "cod") {
    order.paymentStatus = "paid";
  }

  await order.save();
  res.json(order);
});
