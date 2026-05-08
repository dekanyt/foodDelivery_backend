// import express from "express";
// import cors from "cors";
// import cookieParser from "cookie-parser";
// import "dotenv/config";
// import { connecDB } from "./config/Db.js";
// import path from "path";
// import { fileURLToPath } from "url";
// import fs from "fs";

// import userRouter from "./routes/UserRoute.js";
// import itemRouter from "./routes/ItemRouter.js";
// import cartRoute from "./routes/CartRoute.js";
// import orderRouter from "./routes/OrderRoute.js";

// const app = express();
// const port = process.env.PORT || 8000;

// // ✅ Properly set __dirname for ESM
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// // ✅ Ensure uploads directory exists
// const uploadDir = path.join(__dirname, "uploads");
// if (!fs.existsSync(uploadDir)) {
//   fs.mkdirSync(uploadDir);
//   console.log("📁 'uploads' folder created automatically");
// }

// // ✅ Improved CORS setup — allows Authorization header
// app.use(
//   cors({
//     origin: ["http://localhost:5173", "http://localhost:5174"],
//     credentials: true,
//     allowedHeaders: ["Content-Type", "Authorization"],
//     methods: ["GET", "POST", "PUT", "DELETE"],
//   })
// );

// // ✅ Common middleware
// app.use(cookieParser());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // ✅ Serve uploads folder publicly
// app.use("/uploads", express.static(uploadDir));

// // ✅ Connect Database
// connecDB();

// // ✅ Routes
// app.use("/api/user", userRouter);
// app.use("/api/items", itemRouter);
// app.use("/api/cart", cartRoute);
// app.use("/api/orders", orderRouter);

// // ✅ Default route
// app.get("/", (req, res) => {
//   res.send("API working ✅");
// });

// // ✅ Start server
// app.listen(port, () => {
//   console.log(`✅ Server running at http://localhost:${port}`);
// });

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import "dotenv/config";
import { connecDB } from "./config/Db.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

import userRouter from "./routes/UserRoute.js";
import itemRouter from "./routes/ItemRouter.js";
import cartRoute from "./routes/CartRoute.js";
import orderRouter from "./routes/OrderRoute.js";
import { stripeWebhookHandler } from "./controllers/StripeWebhookController.js";

const app = express();
const port = process.env.PORT || 8000;

// ✅ Properly set __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Ensure uploads folder exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// ✅ CORS
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(cookieParser());

// Stripe webhook needs the raw body — mount route before express.json()
app.post("/api/webhook/stripe", express.raw({ type: "application/json" }), stripeWebhookHandler);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(uploadDir));

// ✅ DB
connecDB();

// ✅ Routes
app.use("/api/user", userRouter);
app.use("/api/items", itemRouter);
app.use("/api/cart", cartRoute);
app.use("/api/orders", orderRouter);

// ✅ Default route
app.get("/", (req, res) => res.send("API working ✅"));

app.listen(port, () => console.log(`✅ Server running on port ${port}`));
