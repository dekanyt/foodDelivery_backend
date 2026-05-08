import fs from "fs";
import path from "path";
import { connecDB } from "../config/Db.js";
import Order from "../model/OrderModel.js";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "..", ".env") });

async function main() {
  await connecDB();
  const orders = await Order.find().lean();
  const now = new Date().toISOString().replace(/[:.]/g, "-");
  const outDir = path.join(__dirname, "..", "backups");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, `orders_backup_${now}.json`);
  fs.writeFileSync(outFile, JSON.stringify(orders, null, 2), "utf8");
  console.log("Orders backed up to:", outFile);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
