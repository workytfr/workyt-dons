import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe, isStripeConfigured } from "@/lib/stripe";
import { estProduitBoutique } from "@/lib/products";
import { BOUTIQUE_ACTIVE, MAX_QUANTITE, SITE_URL } from "@/lib/config";
import { montantOption, trouverZone, ZONE_PAR_DEFAUT, type ZoneLivraison } from "@/lib/livraison";

type Ligne = { priceId: string; quantite: number };

function lireLignes(valeur: unknown): Ligne[] | null {
  if (!Array.isArray(valeur) || valeur.length === 0 || valeur.length > 30) return null;
  const lignes = new Map<string, number>();
  for (const l of valeur) {
    const priceId = (l as Ligne)?.priceId;
    const quantite = Number((l as Ligne)?.quantite);
    if (typeof priceId !== "string" || !/^price_[A-Za-z0-9]+$/.test(priceId)) return null;
    if (!Number.isInteger(quantite) || quantite < 1) return null;
    lignes.set(priceId, Math.min(MAX_QUANTITE, (lignes.get(priceId) ?? 0) + quantite));
  }
  return [...lignes].map(([priceId, quantite]) => ({ priceId, quantite }));
}

export async function POST(req: Request) {
  if (!BOUTIQUE_ACTIVE) return NextResponse.json({ erreur: "La boutique est fermée." }, { status: 404 });
  if (!isStripeConfigured()) {
    return NextResponse.json({ erreur: "Les paiements ne sont pas encore configurés." }, { status: 503 });
  }

  let lignes: Ligne[] | null = null;
  let zone: ZoneLivraison | undefined;
  try {
    const corps = await req.json();
    lignes = lireLignes(corps?.lignes);
    zone = trouverZone(corps?.zone ?? ZONE_PAR_DEFAUT);
  } catch {}
  if (!lignes) return NextResponse.json({ erreur: "Panier invalide." }, { status: 400 });
  if (!zone) return NextResponse.json({ erreur: "Zone de livraison inconnue." }, { status: 400 });

  // On ne fait jamais confiance au panier du navigateur : chaque prix est relu
  // chez Stripe et doit appartenir à un produit actif de la boutique.
  let livraison = false;
  let sousTotal = 0; // calculé avec les prix Stripe, jamais ceux du navigateur
  try {
    const prix = await Promise.all(lignes.map((l) => stripe().prices.retrieve(l.priceId, { expand: ["product"] })));
    for (const [i, p] of prix.entries()) {
      const produit = p.product as Stripe.Product | Stripe.DeletedProduct;
      if (!p.active || p.type !== "one_time" || p.currency !== "eur" || ("deleted" in produit && produit.deleted)) {
        return NextResponse.json({ erreur: "Un article n'est plus disponible." }, { status: 409 });
      }
      const prod = produit as Stripe.Product;
      if (!estProduitBoutique(prod) || prod.metadata.epuise === "oui") {
        return NextResponse.json({ erreur: `« ${prod.name} » n'est plus disponible.` }, { status: 409 });
      }
      if (prod.metadata.livraison !== "non") livraison = true;
      sousTotal += (p.unit_amount ?? 0) * lignes[i].quantite;
    }
  } catch {
    return NextResponse.json({ erreur: "Un article du panier est introuvable." }, { status: 409 });
  }

  // Tarifs créés dans Stripe (prioritaires s'ils sont renseignés), sinon la
  // grille de src/lib/livraison.ts.
  const tarifsStripe = (process.env.STRIPE_SHIPPING_RATES ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.startsWith("shr_"));
  const zoneLivraison = zone;
  const shipping_options: Stripe.Checkout.SessionCreateParams.ShippingOption[] = tarifsStripe.length
    ? tarifsStripe.map((shipping_rate) => ({ shipping_rate }))
    : zoneLivraison.options.slice(0, 5).map((o) => {
        const montant = montantOption(o, sousTotal);
        return {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: montant === 0 && o.montant > 0 ? `${o.nom} — offerte` : o.nom,
            fixed_amount: { amount: montant, currency: "eur" },
            ...(o.delai
              ? {
                  delivery_estimate: {
                    minimum: { unit: "business_day", value: o.delai[0] },
                    maximum: { unit: "business_day", value: o.delai[1] },
                  },
                }
              : {}),
            metadata: { zone: zoneLivraison.id, option: o.id },
          },
        };
      });

  try {
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      line_items: lignes.map((l) => ({ price: l.priceId, quantity: l.quantite })),
      success_url: `${SITE_URL}/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/boutique`,
      customer_creation: "always",
      phone_number_collection: { enabled: livraison },
      ...(livraison
        ? {
            shipping_address_collection: {
              allowed_countries: zoneLivraison.pays as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[],
            },
            shipping_options,
          }
        : {}),
      metadata: { type: "boutique", ...(livraison ? { zone: zoneLivraison.id } : {}) },
      payment_intent_data: { metadata: { type: "boutique" }, description: "Commande boutique Workyt" },
    });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout/boutique]", err);
    return NextResponse.json({ erreur: "Stripe n'a pas pu ouvrir le paiement. Réessaie dans un instant." }, { status: 502 });
  }
}
