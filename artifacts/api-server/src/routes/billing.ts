import { Router } from "express";
import Stripe from "stripe";
import { db } from "@workspace/db";
import { userPreferencesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../lib/auth";
import type { Request, Response } from "express";

const router = Router();

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const stripePremiumPriceId = process.env.STRIPE_PRICE_ID_PREMIUM;

const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, { apiVersion: "2025-04-30.basil" })
  : null;

const FREE_ANALYSIS_LIMIT = 5;

export async function getUserTier(userId: string): Promise<"free" | "premium"> {
  const [prefs] = await db
    .select({ tier: userPreferencesTable.tier })
    .from(userPreferencesTable)
    .where(eq(userPreferencesTable.userId, userId));
  return prefs?.tier ?? "free";
}

export async function checkAnalysisLimit(userId: string): Promise<boolean> {
  const tier = await getUserTier(userId);
  if (tier === "premium") return true;

  const { dreamsTable } = await import("@workspace/db");
  const { and, eq: eqQ, sql, isNull } = await import("drizzle-orm");
  const [result] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(dreamsTable)
    .where(and(eqQ(dreamsTable.userId, userId), eqQ(dreamsTable.analysisStatus, "complete"), isNull(dreamsTable.archivedAt)));
  const analyzed = result?.count ?? 0;
  return analyzed < FREE_ANALYSIS_LIMIT;
};

router.get("/billing/status", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;
  const tier = await getUserTier(authReq.userId);
  const canAnalyze = await checkAnalysisLimit(authReq.userId);
  res.json({
    tier,
    canAnalyze,
    freeAnalysisLimit: FREE_ANALYSIS_LIMIT,
  });
});

router.post("/billing/checkout", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;

  if (!stripe || !stripePremiumPriceId) {
    res.status(503).json({ error: "Billing not configured" });
    return;
  }

  const domain = process.env.REPLIT_DEV_DOMAIN ?? "localhost";
  const successUrl = `https://${domain}/settings?upgraded=true`;
  const cancelUrl = `https://${domain}/settings?cancelled=true`;

  let [prefs] = await db
    .select()
    .from(userPreferencesTable)
    .where(eq(userPreferencesTable.userId, authReq.userId));

  let customerId = prefs?.stripeCustomerId ?? null;
  if (!customerId) {
    const customer = await stripe.customers.create({
      metadata: { clerkUserId: authReq.userId },
    });
    customerId = customer.id;
    await db
      .insert(userPreferencesTable)
      .values({ userId: authReq.userId, stripeCustomerId: customerId })
      .onConflictDoUpdate({
        target: userPreferencesTable.userId,
        set: { stripeCustomerId: customerId, updatedAt: new Date() },
      });
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ["card"],
    mode: "subscription",
    line_items: [{ price: stripePremiumPriceId, quantity: 1 }],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { clerkUserId: authReq.userId },
  });

  res.json({ url: session.url });
});

router.post("/billing/portal", requireAuth, async (req, res): Promise<void> => {
  const authReq = req as AuthenticatedRequest;

  if (!stripe) {
    res.status(503).json({ error: "Billing not configured" });
    return;
  }

  const domain = process.env.REPLIT_DEV_DOMAIN ?? "localhost";

  const [prefs] = await db
    .select({ stripeCustomerId: userPreferencesTable.stripeCustomerId })
    .from(userPreferencesTable)
    .where(eq(userPreferencesTable.userId, authReq.userId));

  if (!prefs?.stripeCustomerId) {
    res.status(400).json({ error: "No billing account found" });
    return;
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: prefs.stripeCustomerId,
    return_url: `https://${domain}/settings`,
  });

  res.json({ url: portalSession.url });
});

router.post(
  "/billing/webhook",
  async (req: Request, res: Response): Promise<void> => {
    if (!stripe || !stripeWebhookSecret) {
      res.status(503).json({ error: "Webhook not configured" });
      return;
    }

    const sig = req.headers["stripe-signature"] as string;
    let event: Stripe.Event;

    try {
      const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
      if (!rawBody) {
        res.status(400).json({ error: "No raw body available" });
        return;
      }
      event = stripe.webhooks.constructEvent(rawBody, sig, stripeWebhookSecret);
    } catch {
      res.status(400).json({ error: "Webhook signature verification failed" });
      return;
    }

    if (
      event.type === "customer.subscription.created" ||
      event.type === "customer.subscription.updated"
    ) {
      const sub = event.data.object as Stripe.Subscription;
      const customerId = sub.customer as string;
      const isActive = sub.status === "active" || sub.status === "trialing";

      await db
        .update(userPreferencesTable)
        .set({
          tier: isActive ? "premium" : "free",
          stripeSubscriptionId: sub.id,
          updatedAt: new Date(),
        })
        .where(eq(userPreferencesTable.stripeCustomerId, customerId));
    }

    if (event.type === "customer.subscription.deleted") {
      const sub = event.data.object as Stripe.Subscription;
      const customerId = sub.customer as string;
      await db
        .update(userPreferencesTable)
        .set({ tier: "free", stripeSubscriptionId: null, updatedAt: new Date() })
        .where(eq(userPreferencesTable.stripeCustomerId, customerId));
    }

    res.json({ received: true });
  }
);

export default router;
