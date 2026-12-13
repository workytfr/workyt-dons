"use client";

import { Plus } from "lucide-react";
import { usePanier, type ArticlePanier } from "./PanierProvider";

type Props = { article: Omit<ArticlePanier, "quantite">; epuise?: boolean; grand?: boolean };

export default function AjouterAuPanier({ article, epuise, grand }: Props) {
  const { ajouter } = usePanier();
  if (epuise) {
    return (
      <button type="button" disabled className={grand ? "wk-btn-ghost w-full" : "wk-btn-ghost !px-4 !py-2 text-sm"}>
        Épuisé
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => ajouter(article)}
      className={grand ? "wk-btn-orange w-full" : "wk-btn-ink !px-4 !py-2 text-sm"}
    >
      <Plus className="h-4 w-4" /> Ajouter au panier
    </button>
  );
}
