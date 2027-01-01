"use client";

import type { User } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, jsonBody } from "@/services/api-client";

interface PaymentOrder {
  orderId: string;
  amount: number;
  currency: string;
  tokens: number;
  keyId?: string;
}

interface PaymentVerification {
  user: Pick<User, "id" | "tokens">;
}

let razorpayScriptPromise: Promise<void> | null = null;

function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (razorpayScriptPromise) return razorpayScriptPromise;
  razorpayScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error("Could not load the payment checkout. Please try again."));
    };
    document.head.appendChild(script);
  });
  return razorpayScriptPromise;
}

export function useWallet() {
  const { user, updateUser } = useAuth();

  async function buy(packId: string): Promise<void> {
    if (!user) throw new Error("Log in to buy tokens.");
    const order = await apiRequest<PaymentOrder>("/payments/order", {
      method: "POST",
      body: jsonBody({ packId }),
    });
    if (!order.keyId) throw new Error("Razorpay is not configured on the backend yet.");
    await loadRazorpay();
    if (!window.Razorpay) throw new Error("Payment checkout did not initialize.");

    await new Promise<void>((resolve, reject) => {
      const checkout = new window.Razorpay!({
        key: order.keyId!,
        amount: order.amount,
        currency: order.currency,
        name: "BriefReady",
        description: `${order.tokens} analysis tokens`,
        order_id: order.orderId,
        handler: async response => {
          try {
            const verified = await apiRequest<PaymentVerification>("/payments/verify", {
              method: "POST",
              body: jsonBody({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              }),
            });
            updateUser({ ...user, ...verified.user });
            resolve();
          } catch (error) {
            reject(error);
          }
        },
        modal: {
          ondismiss: () => reject(new Error("Payment was cancelled.")),
        },
      });
      checkout.on("payment.failed", response => {
        reject(new Error(response.error?.description ?? "Payment failed. Please try again."));
      });
      checkout.open();
    });
  }

  return { user, buy };
}
