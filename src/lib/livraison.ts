/**
 * Frais de port de la boutique — LE fichier à modifier pour changer les tarifs.
 *
 * Montants en centimes. Pas besoin de créer de « tarifs de livraison » dans
 * Stripe : ils sont envoyés à chaque paiement depuis cette grille.
 *
 * Le client choisit sa zone dans le panier. Stripe n'accepte ensuite qu'une
 * adresse dans les pays de cette zone : impossible de payer le tarif France
 * pour une livraison en Suisse.
 */

export type OptionLivraison = {
  id: string;
  nom: string; // affiché sur la page de paiement Stripe
  montant: number; // centimes
  delai?: [number, number]; // jours ouvrés min / max
  /** Livraison offerte au-delà de ce sous-total (centimes). */
  offerteDes?: number;
};

export type ZoneLivraison = {
  id: string;
  nom: string;
  pays: string[]; // codes ISO acceptés par Stripe
  options: OptionLivraison[]; // 5 au maximum (limite Stripe)
};

export const ZONES: ZoneLivraison[] = [
  {
    id: "france",
    nom: "France métropolitaine et Monaco",
    pays: ["FR", "MC"],
    options: [
      { id: "suivi", nom: "Colissimo suivi", montant: 590, delai: [2, 4], offerteDes: 5000 },
      // Exemple d'option supplémentaire :
      // { id: "retrait", nom: "Remise en main propre (événement Workyt)", montant: 0 },
    ],
  },
  {
    id: "europe",
    nom: "Belgique, Luxembourg, Suisse",
    pays: ["BE", "LU", "CH"],
    options: [{ id: "suivi-ue", nom: "Colissimo international suivi", montant: 1290, delai: [4, 8] }],
  },
];

export const ZONE_PAR_DEFAUT = ZONES[0].id;

export function trouverZone(id: unknown): ZoneLivraison | undefined {
  return ZONES.find((z) => z.id === id);
}

/** Prix réellement facturé pour une option, selon le sous-total. */
export function montantOption(o: OptionLivraison, sousTotal: number): number {
  return o.offerteDes != null && sousTotal >= o.offerteDes ? 0 : o.montant;
}

/** Option la moins chère d'une zone pour ce sous-total (pour l'affichage). */
export function meilleureOption(zone: ZoneLivraison, sousTotal: number) {
  return zone.options
    .map((o) => ({ option: o, montant: montantOption(o, sousTotal) }))
    .sort((a, b) => a.montant - b.montant)[0];
}

/** Plus petit seuil de livraison offerte de la zone, s'il y en a un. */
export function seuilOffert(zone: ZoneLivraison): number | null {
  const seuils = zone.options.map((o) => o.offerteDes).filter((s): s is number => s != null);
  return seuils.length ? Math.min(...seuils) : null;
}
