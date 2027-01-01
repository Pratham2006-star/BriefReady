import { randomUUID } from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { env } from "../config/environment";
import { query, withTransaction } from "../config/database";
import { requireAuth, getAuthenticatedUser } from "../middleware/auth.middleware";
import { createRazorpayOrder, getTokenPack, verifyCheckoutSignature } from "../services/payment.service";
import { asyncHandler } from "../utils/async-handler";
import { AppError } from "../utils/app-error";

const router = Router();
router.use(requireAuth);

router.post("/order", asyncHandler(async (req, res) => {
  const { packId } = z.object({ packId: z.string().min(1).max(32) }).parse(req.body);
  const user = getAuthenticatedUser(req);
  const { order, pack } = await createRazorpayOrder({ userId: user.id, packId });
  await query(
    `INSERT INTO payments (order_id, user_id, pack_id, tokens, amount_paise)
     VALUES ($1, $2, $3, $4, $5)`,
    [order.id, user.id, packId, pack.tokens, pack.amountPaise]
  );
  res.status(201).json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    tokens: pack.tokens,
    keyId: env.RAZORPAY_KEY_ID,
  });
}));

router.post("/verify", asyncHandler(async (req, res) => {
  const input = z.object({
    orderId: z.string().min(1).max(64),
    paymentId: z.string().min(1).max(64),
    signature: z.string().min(1).max(256),
  }).parse(req.body);
  if (!verifyCheckoutSignature(input)) {
    throw new AppError("Payment signature is invalid.", 400, "INVALID_PAYMENT_SIGNATURE");
  }

  const user = getAuthenticatedUser(req);
  const balance = await withTransaction(async client => {
    const payment = await client.query<{
      user_id: string;
      tokens: number;
      status: string;
    }>(
      "SELECT user_id, tokens, status FROM payments WHERE order_id = $1 FOR UPDATE",
      [input.orderId]
    );
    const row = payment.rows[0];
    if (!row || row.user_id !== user.id) throw AppError.notFound("Payment order not found.");
    if (row.status === "paid") {
      const wallet = await client.query<{ balance: number }>(
        "SELECT balance FROM wallets WHERE user_id = $1",
        [user.id]
      );
      return wallet.rows[0]?.balance ?? 0;
    }
    if (row.status !== "created") throw new AppError("Payment order is not payable.", 409, "PAYMENT_NOT_PENDING");

    await client.query(
      `UPDATE payments SET status = 'paid', payment_id = $2, paid_at = now()
       WHERE order_id = $1`,
      [input.orderId, input.paymentId]
    );
    const wallet = await client.query<{ balance: number }>(
      `UPDATE wallets SET balance = balance + $2, updated_at = now()
       WHERE user_id = $1 RETURNING balance`,
      [user.id, row.tokens]
    );
    if (!wallet.rows[0]) throw AppError.notFound("Wallet not found.");
    await client.query(
      `INSERT INTO token_ledger (id, user_id, amount, state)
       VALUES ($1, $2, $3, 'credited')`,
      [randomUUID(), user.id, row.tokens]
    );
    return wallet.rows[0].balance;
  });

  res.json({ user: { id: user.id, tokens: balance } });
}));

export default router;
