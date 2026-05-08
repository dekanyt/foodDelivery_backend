import { connecDB } from "../config/Db.js";
import Order from "../model/OrderModel.js";
import { fileURLToPath } from "url";
import path from "path";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "..", ".env") });

async function main() {
  await connecDB();
  const orders = await Order.find({ sessionId: { $exists: true, $ne: null }, paymentStatus: { $ne: "paid" } }).lean();
  console.log(`Found ${orders.length} orders with sessionId and not paid.`);
  for (const o of orders) {
    const sid = o.sessionId;
    console.log(`Calling confirm endpoint for session ${sid} (order ${o._id})`);
    try {
      const res = await fetch(`http://localhost:${process.env.PORT||8000}/api/orders/confirm?session_id=${encodeURIComponent(sid)}`);
      const body = await res.text();
      console.log(` - HTTP ${res.status}: ${body.substring(0, 400)}`);
    } catch (err) {
      console.error(` - request failed: ${err.message}`);
    }
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
