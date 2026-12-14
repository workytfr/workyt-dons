# dons.workyt.fr

Site de dons et boutique solidaire de l'association Workyt. Next.js 16, Stripe Checkout, charte graphique de workyt.fr
(Funnel Display + Montserrat, papier `#fdfaf4`, orange `#ff6a1a`, Foxy).

Aucune base de données : **Stripe est la source de vérité** (dons, donateurs, abonnements, commandes, catalogue).
Pas d'abonnement à une plateforme e-commerce : on ne paie que la commission Stripe sur chaque paiement.

## Démarrer

```bash
npm install
cp .env.example .env.local   # renseigner STRIPE_SECRET_KEY (clé de test sk_test_…)
npm run dev                   # http://localhost:3000
npm run stripe:listen         # (Stripe CLI) relaie les webhooks, donne STRIPE_WEBHOOK_SECRET
```

Carte de test : `4242 4242 4242 4242`, date future, CVC quelconque.

## Dons

- Ponctuel ou mensuel, montants proposés ou libres (1 € à 10 000 €) : `src/lib/config.ts`.
- Le don mensuel est un abonnement Stripe. Pour que les donateurs le gèrent eux-mêmes, activer le
  **portail client** (Paramètres › Facturation › Portail client) et copier son « lien de connexion » dans
  `NEXT_PUBLIC_STRIPE_PORTAIL_URL`.
- `NEXT_PUBLIC_RECU_FISCAL=true` **uniquement** si l'asso est habilitée à émettre des reçus fiscaux
  (intérêt général) : affiche la réduction de 66 % et rend l'adresse obligatoire.

## Boutique — gérée depuis le tableau de bord Stripe

Créer un produit dans Stripe › Catalogue de produits :

1. Nom, description, **photos** (hébergées par Stripe), prix **ponctuel en EUR** (prix par défaut).
2. Métadonnées :
   | clé | valeur | rôle |
   |---|---|---|
   | `boutique` | `workyt` | **obligatoire** : le produit apparaît sur le site |
   | `categorie` | ex. `Textile` | regroupement et pastille |
   | `ordre` | `1`, `2`… | ordre d'affichage |
   | `livraison` | `non` | produit dématérialisé ou remis en main propre |
   | `epuise` | `oui` | affiché mais non commandable |

Le catalogue est relu toutes les 5 minutes. Les prix du panier sont revérifiés chez Stripe au paiement.
### Frais de port

Tout est dans **`src/lib/livraison.ts`** : zones (pays acceptés), options, montants, délais, seuil de livraison offerte.

| Zone | Pays | Tarif par défaut |
|---|---|---|
| France | FR, MC | Colissimo suivi 5,90 €, **offerte dès 50 €** |
| Europe | BE, LU, CH | Colissimo international 12,90 € |

Le client choisit sa zone dans le panier (affichage des frais, du total et de la jauge « plus que X € »).
Stripe n'accepte ensuite qu'une adresse dans cette zone. Le seuil est calculé côté serveur avec les prix Stripe.
Jusqu'à 5 options par zone (ex. remise en main propre à 0 €, exemple commenté dans le fichier).
Les articles avec la métadonnée `livraison=non` n'entraînent pas de frais de port.
`STRIPE_SHIPPING_RATES` (IDs `shr_…`) remplace cette grille si on préfère gérer les tarifs dans Stripe.
Les commandes à expédier sont dans Stripe › Paiements (adresse de livraison incluse).

Avant d'ouvrir la boutique : compléter les passages `[…]` de `src/app/cgv/page.tsx` (RNA, adresse, délai, médiateur).
`NEXT_PUBLIC_BOUTIQUE_ACTIVE=false` masque la boutique.

## Photos de l'association

`src/data/photos.ts` + fichiers dans `public/photos/`. Tant qu'une photo manque, un encart Foxy la remplace.

## Mise en production

1. Héberger l'app Node (`npm run build && npm start`) et pointer `dons.workyt.fr` dessus.
2. Variables : clés **live**, `NEXT_PUBLIC_SITE_URL=https://dons.workyt.fr`.
3. Stripe › Développeurs › Webhooks : point de terminaison `https://dons.workyt.fr/api/webhook`,
   événements `checkout.session.completed` et `customer.subscription.deleted`, secret dans `STRIPE_WEBHOOK_SECRET`.
4. Stripe › Paramètres › Image de marque : logo et couleur `#ff6a1a`, pour que la page de paiement soit aux couleurs de Workyt.
5. Facultatif : `DISCORD_WEBHOOK_URL` pour être prévenu de chaque don ou commande.
