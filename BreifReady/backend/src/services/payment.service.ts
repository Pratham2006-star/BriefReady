import crypto from "crypto";
import Razorpay from "razorpay";
import { env } from "../config/environment";
import { AppError } from "../utils/app-error";

const TOKEN_PACKS: Record<string, { amountPaise: number; tokens: number }> = {
  starter_50: { amountPaise: 19900, tokens: 50 },
  pro_200: { amountPaise: 69900, tokens: 200 },
};

function getRazorpayClient(): Razorpay {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw new AppError("Razorpay keys are not configured", 500, "PAYMENT_CONFIG_ERROR");
  }
  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });
}

export function getTokenPack(packId: string) {
  const pack = TOKEN_PACKS[packId];
  if (!pack) {
    throw new AppError("Invalid token pack", 400, "INVALID_PACK");
  }
  return pack;
}

export async function createRazorpayOrder(params: { userId: string; packId: string }) {
  const pack = getTokenPack(params.packId);
  const client = getRazorpayClient();

  const order = await client.orders.create({
    amount: pack.amountPaise,
    currency: "INR",
    receipt: `br_${params.userId.slice(0, 8)}_${Date.now()}`,
    notes: { userId: params.userId, packId: params.packId, tokens: String(pack.tokens) },
  });

  return { order, pack };
}

export function verifyCheckoutSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  if (!env.RAZORPAY_KEY_SECRET) return false;
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  if (params.signature.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(params.signature));
}

export function verifyWebhookSignature(rawBody: Buffer, signature: string): boolean {
  if (!env.RAZORPAY_WEBHOOK_SECRET) return false;
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  if (signature.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}