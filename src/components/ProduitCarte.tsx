import Image from "next/image";
import Link from "next/link";
import type { Produit } from "@/lib/products";
import { euros } from "@/lib/config";
import AjouterAuPanier from "./panier/AjouterAuPanier";

export default function ProduitCarte({ produit }: { produit: Produit }) {
  const lien = `/boutique/${produit.id}`;
  return (
    <article className="group flex flex-col">
      <Link href={lien} className="relative block aspect-square overflow-hidden rounded-[24px] bg-wk-paper-2">
        {produit.image ? (
          <Image
            src={produit.image}
            alt={produit.nom}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
            className="object-cover transition-transform duration-[400ms] ease-[cubic-bezier(0.23,1,0.32,1)] can-hover:group-hover:scale-[1.04]"
          />
        ) : (
          <Image src="/foxy/bonjour.svg" alt="" fill className="object-contain p-12" />
        )}
        {produit.categorie && <span className="wk-chip absolute left-3 top-3">{produit.categorie}</span>}
        {produit.epuise && <span className="wk-chip absolute right-3 top-3 !bg-wk-ink !text-white">Épuisé</span>}
      </Link>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-xl leading-tight">
            <Link href={lien} className="transition-colors duration-150 can-hover:hover:text-wk-accent">{produit.nom}</Link>
          </h3>
          {produit.description && <p className="mt-1 line-clamp-2 text-sm text-[rgba(26,21,18,0.6)]">{produit.description}</p>}
        </div>
        <p className="font-display shrink-0 text-xl">{euros(produit.prix)}</p>
      </div>
      <div className="mt-4">
        <AjouterAuPanier
          epuise={produit.epuise}
          article={{ priceId: produit.priceId, produitId: produit.id, nom: produit.nom, prix: produit.prix, image: produit.image, livraison: produit.livraison }}
        />
      </div>
    </article>
  );
}
