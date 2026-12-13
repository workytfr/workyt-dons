export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const BOUTIQUE_ACTIVE = process.env.NEXT_PUBLIC_BOUTIQUE_ACTIVE !== "false";
export const RECU_FISCAL = process.env.NEXT_PUBLIC_RECU_FISCAL === "true";

/** Bornes d'un don, en centimes. */
export const DON_MIN = 100; // 1 €
export const DON_MAX = 1_000_000; // 10 000 €

export const MONTANTS_PONCTUELS = [10, 20, 50, 100];
export const MONTANTS_MENSUELS = [5, 10, 20, 30];

/** Métadonnée qui range un produit Stripe dans la boutique dons.workyt.fr. */
export const BOUTIQUE_META_KEY = "boutique";
export const BOUTIQUE_META_VALUE = "workyt";

export const MAX_QUANTITE = 10;

export const WORKYT_URL = "https://workyt.fr";
export const CONTACT_EMAIL = "contact@workyt.fr";

export function euros(cents: number, opts: { decimals?: boolean } = {}): string {
  const decimals = opts.decimals ?? cents % 100 !== 0;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(cents / 100);
}

export const PORTAIL_URL = process.env.NEXT_PUBLIC_STRIPE_PORTAIL_URL || null;
