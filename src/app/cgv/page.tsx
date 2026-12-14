import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BOUTIQUE_ACTIVE, CONTACT_EMAIL } from "@/lib/config";

export const metadata: Metadata = { title: "Conditions générales de vente" };

/*
 * MODÈLE À FAIRE VALIDER par le bureau de l'association avant l'ouverture de la
 * boutique. Les passages entre crochets sont à compléter.
 */
const SECTIONS: { titre: string; texte: string[] }[] = [
  {
    titre: "1. Vendeur",
    texte: [
      "Les ventes sont réalisées par l'association Workyt, association loi 1901, [numéro RNA], [adresse du siège]. Contact : " + CONTACT_EMAIL + ".",
    ],
  },
  {
    titre: "2. Produits et prix",
    texte: [
      "Les produits proposés sont décrits sur leur fiche. Les prix sont indiqués en euros, toutes taxes comprises le cas échéant. Les frais de livraison sont indiqués avant le paiement.",
      "Les bénéfices des ventes financent les activités de l'association.",
    ],
  },
  {
    titre: "3. Commande et paiement",
    texte: [
      "La commande est validée après le paiement, réalisé par carte bancaire via la plateforme sécurisée Stripe. L'association n'a jamais accès aux données bancaires.",
      "Une confirmation est envoyée par e-mail.",
    ],
  },
  {
    titre: "4. Livraison",
    texte: [
      "Les commandes sont expédiées en France métropolitaine, à Monaco, en Belgique, au Luxembourg et en Suisse. Les frais et délais de livraison dépendent de la zone et sont indiqués dans le panier puis sur la page de paiement, avant toute validation. Les commandes sont préparées par des bénévoles ; les délais sont donc indicatifs.",
      "Pour la Suisse, d'éventuels droits de douane ou taxes d'importation restent à la charge du destinataire.",
    ],
  },
  {
    titre: "5. Droit de rétractation",
    texte: [
      "Conformément aux articles L221-18 et suivants du Code de la consommation, l'acheteur dispose de 14 jours à compter de la réception pour se rétracter, sans avoir à se justifier, en écrivant à " + CONTACT_EMAIL + ". Les frais de retour sont à sa charge. Le remboursement intervient dans les 14 jours suivant la réception du retour.",
    ],
  },
  {
    titre: "6. Garanties",
    texte: [
      "Les produits bénéficient de la garantie légale de conformité (articles L217-3 et suivants du Code de la consommation) et de la garantie des vices cachés (articles 1641 et suivants du Code civil).",
    ],
  },
  {
    titre: "7. Données personnelles",
    texte: [
      "Les données collectées (nom, e-mail, adresse) servent uniquement au traitement de la commande. Voir la politique de confidentialité de workyt.fr.",
    ],
  },
  {
    titre: "8. Litiges",
    texte: [
      "En cas de litige, une solution amiable sera recherchée en priorité. L'acheteur peut recourir gratuitement à un médiateur de la consommation : [nom et coordonnées du médiateur].",
    ],
  },
];

export default function CGV() {
  if (!BOUTIQUE_ACTIVE) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="wk-kicker">Boutique solidaire</p>
      <h1 className="wk-title mt-5 text-5xl">Conditions générales de vente</h1>
      <div className="mt-12 space-y-10">
        {SECTIONS.map((s) => (
          <section key={s.titre}>
            <h2 className="font-display text-2xl">{s.titre}</h2>
            {s.texte.map((t) => (
              <p key={t} className="mt-3 leading-relaxed text-[rgba(26,21,18,0.72)]">{t}</p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
