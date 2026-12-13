import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Client Stripe côté serveur. Lève une erreur claire si la clé manque. */
export function stripe(): Stripe {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY manquante : copier .env.example en .env.local");
  client = new Stripe(key, { appInfo: { name: "workyt-dons", url: "https://dons.workyt.fr" } });
  return client;
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
