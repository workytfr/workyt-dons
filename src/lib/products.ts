import "server-only";
import type Stripe from "stripe";
import { stripe, isStripeConfigured } from "./stripe";
import { BOUTIQUE_META_KEY, BOUTIQUE_META_VALUE } from "./config";

export type Produit = {
  id: string;
  nom: string;
  description: string | null;
  image: string | null;
  images: string[];
  priceId: string;
  prix: number; // centimes
  categorie: string | null;
  livraison: boolean;
  epuise: boolean;
  ordre: number;
};

export function estProduitBoutique(p: Stripe.Product): boolean {
  return p.active && p.metadata?.[BOUTIQUE_META_KEY] === BOUTIQUE_META_VALUE;
}

function versProduit(p: Stripe.Product): Produit | null {
  const price = p.default_price;
  if (!price || typeof price === "string") return null;
  if (!price.active || price.type !== "one_time" || price.currency !== "eur" || price.unit_amount == null) return null;
  return {
    id: p.id,
    nom: p.name,
    description: p.description,
    image: p.images[0] ?? null,
    images: p.images,
    priceId: price.id,
    prix: price.unit_amount,
    categorie: p.metadata.categorie || null,
    // Produits physiques par défaut ; metadata livraison=non pour un produit
    // dématérialisé ou à retirer sur place.
    livraison: p.metadata.livraison !== "non",
    epuise: p.metadata.epuise === "oui",
    ordre: Number(p.metadata.ordre ?? 100) || 100,
  };
}

/**
 * Catalogue de la boutique : les produits Stripe actifs marqués
 * metadata boutique=workyt, avec un prix par défaut en euros.
 * Le catalogue se gère donc entièrement depuis le tableau de bord Stripe.
 */
export async function listerProduits(): Promise<Produit[]> {
  if (!isStripeConfigured()) return [];
  const produits: Produit[] = [];
  for await (const p of stripe().products.list({ active: true, limit: 100, expand: ["data.default_price"] })) {
    if (!estProduitBoutique(p)) continue;
    const prod = versProduit(p);
    if (prod) produits.push(prod);
  }
  return produits.sort((a, b) => a.ordre - b.ordre || a.nom.localeCompare(b.nom, "fr"));
}

export async function lireProduit(id: string): Promise<Produit | null> {
  if (!isStripeConfigured() || !/^prod_[A-Za-z0-9]+$/.test(id)) return null;
  try {
    const p = await stripe().products.retrieve(id, { expand: ["default_price"] });
    return estProduitBoutique(p) ? versProduit(p) : null;
  } catch {
    return null;
  }
}
