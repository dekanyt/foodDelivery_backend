import { connecDB } from "../config/Db.js";
import Order from "../model/OrderModel.js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "..", ".env") });

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("Usage: node markOrderPaid.js <orderId>");
    process.exit(1);
  }
  const orderId = args[0];
  await connecDB();
  const order = await Order.findById(orderId);
  if (!order) {
    console.error("Order not found", orderId);
    process.exit(1);
  }
  console.log(`Before: paymentStatus=${order.paymentStatus} status=${order.status} transactionId=${order.transactionId}`);
  order.paymentStatus = "paid";
  order.status = "succeeded";
  if (!order.transactionId) order.transactionId = `manual-${Date.now()}`;
  await order.save();
  console.log(`Order ${orderId} marked paid.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
