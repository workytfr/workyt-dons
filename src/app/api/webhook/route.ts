import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { euros } from "@/lib/config";
import { notifierDiscord } from "@/lib/notify";

/**
 * Événements Stripe. Stripe reste la source de vérité (dons, clients, commandes
 * sont tous visibles dans le tableau de bord) : ici on ne fait que prévenir l'asso.
 * Événements à cocher dans Stripe : checkout.session.completed et
 * customer.subscription.deleted.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ erreur: "Signature absente." }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), signature, secret);
  } catch (err) {
    console.error("[webhook] signature invalide", err);
    return NextResponse.json({ erreur: "Signature invalide." }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object;
      if (s.payment_status === "unpaid") break;
      const montant = euros(s.amount_total ?? 0, { decimals: true });
      const nom = s.customer_details?.name ?? "Quelqu'un";
      if (s.metadata?.type === "boutique") {
        let envoi = "";
        try {
          const detail = await stripe().checkout.sessions.retrieve(s.id, { expand: ["shipping_cost.shipping_rate"] });
          const tarif = detail.shipping_cost?.shipping_rate;
          const adresse = detail.collected_information?.shipping_details?.address;
          if (tarif && typeof tarif !== "string") envoi = ` · ${tarif.display_name}`;
          if (adresse) envoi += ` → ${adresse.postal_code ?? ""} ${adresse.city ?? ""} (${adresse.country ?? ""})`;
        } catch {}
        await notifierDiscord(`🛍️ Nouvelle commande boutique : **${montant}** — ${nom}${envoi}. À préparer depuis Stripe.`);
      } else if (s.metadata?.frequence === "mensuel") {
        await notifierDiscord(`🧡 Nouveau soutien mensuel : **${montant}/mois** — merci ${nom} !`);
      } else {
        await notifierDiscord(`🧡 Nouveau don : **${montant}** — merci ${nom} !`);
      }
      break;
    }
    case "customer.subscription.deleted": {
      await notifierDiscord("Un soutien mensuel vient de s'arrêter.");
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ recu: true });
}
