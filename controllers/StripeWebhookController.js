import Stripe from "stripe";
import Order from "../model/OrderModel.js";

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

// webhook handler expects raw body (use express.raw on the route)
export const stripeWebhookHandler = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    console.warn("Stripe or webhook secret not configured; ignoring webhook");
    return res.status(400).send("Stripe webhook not configured");
  }

  let event;
  try {
    // req.body is raw buffer when express.raw is used
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const sessionId = session.id;
        const paymentIntentId = session.payment_intent || null;

        // Update order by sessionId
        const order = await Order.findOneAndUpdate(
          { sessionId },
          {
            paymentStatus: "paid",
            transactionId: paymentIntentId,
            status: "succeeded",
          },
          { new: true }
        );

        if (order) {
          console.log(`Order ${order._id} marked paid by webhook (session ${sessionId})`);
        } else {
          console.warn(`No order found with sessionId=${sessionId} to mark paid`);
        }
        break;
      }

      case "payment_intent.succeeded": {
        const pi = event.data.object;
        const paymentIntentId = pi.id;

        // Try to find order by transactionId or sessionId
        let order = await Order.findOneAndUpdate(
          { transactionId: paymentIntentId },
          { paymentStatus: "paid", status: "succeeded" },
          { new: true }
        );

        if (!order && pi.metadata && pi.metadata.session_id) {
          order = await Order.findOneAndUpdate(
            { sessionId: pi.metadata.session_id },
            { paymentStatus: "paid", transactionId: paymentIntentId, status: "succeeded" },
            { new: true }
          );
        }

        if (order) console.log(`Order ${order._id} marked paid by payment_intent ${paymentIntentId}`);
        else console.warn(`No order matched for payment_intent ${paymentIntentId}`);
        break;
      }

      default:
        // ignore other events
        break;
    }
  } catch (err) {
    console.error("Error handling webhook event:", err);
    return res.status(500).send("Webhook handling error");
  }

  res.json({ received: true });
};
