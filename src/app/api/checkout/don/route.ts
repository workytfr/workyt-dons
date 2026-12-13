import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe, isStripeConfigured } from "@/lib/stripe";
import { DON_MAX, DON_MIN, RECU_FISCAL, SITE_URL } from "@/lib/config";

type Corps = { montant?: unknown; frequence?: unknown; dedicace?: unknown };

export async function POST(req: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ erreur: "Les paiements ne sont pas encore configurés." }, { status: 503 });
  }

  let corps: Corps;
  try {
    corps = await req.json();
  } catch {
    return NextResponse.json({ erreur: "Requête invalide." }, { status: 400 });
  }

  // Montant reçu en euros (entier ou décimal), converti en centimes.
  const euros = typeof corps.montant === "number" ? corps.montant : Number(corps.montant);
  const montant = Math.round(euros * 100);
  if (!Number.isFinite(montant) || montant < DON_MIN || montant > DON_MAX) {
    return NextResponse.json(
      { erreur: `Le don doit être compris entre ${DON_MIN / 100} € et ${DON_MAX / 100} €.` },
      { status: 400 },
    );
  }
  const mensuel = corps.frequence === "mensuel";
  const dedicace = typeof corps.dedicace === "string" ? corps.dedicace.trim().slice(0, 200) : "";

  const metadata = { type: "don", frequence: mensuel ? "mensuel" : "ponctuel", ...(dedicace ? { dedicace } : {}) };

  const base: Stripe.Checkout.SessionCreateParams = {
    locale: "fr",
    success_url: `${SITE_URL}/merci?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${SITE_URL}/#don`,
    billing_address_collection: RECU_FISCAL ? "required" : "auto",
    metadata,
  };

  try {
    const session = await stripe().checkout.sessions.create(
      mensuel
        ? {
            ...base,
            mode: "subscription",
            line_items: [
              {
                quantity: 1,
                price_data: {
                  currency: "eur",
                  unit_amount: montant,
                  recurring: { interval: "month" },
                  product_data: { name: "Don mensuel à Workyt" },
                },
              },
            ],
            subscription_data: { metadata, description: "Soutien mensuel à l'association Workyt" },
          }
        : {
            ...base,
            mode: "payment",
            submit_type: "donate",
            customer_creation: "always",
            line_items: [
              {
                quantity: 1,
                price_data: {
                  currency: "eur",
                  unit_amount: montant,
                  product_data: { name: "Don à Workyt", description: "Association loi 1901 · entraide scolaire gratuite" },
                },
              },
            ],
            payment_intent_data: { metadata, description: "Don ponctuel à l'association Workyt" },
          },
    );
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout/don]", err);
    return NextResponse.json({ erreur: "Stripe n'a pas pu ouvrir le paiement. Réessaie dans un instant." }, { status: 502 });
  }
}
