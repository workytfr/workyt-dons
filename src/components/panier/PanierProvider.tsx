"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type ArticlePanier = {
  priceId: string;
  produitId: string;
  nom: string;
  prix: number; // centimes, indicatif : Stripe recalcule le total
  image: string | null;
  /** Article à expédier (absent dans les anciens paniers : on suppose oui). */
  livraison?: boolean;
  quantite: number;
};

type Panier = {
  articles: ArticlePanier[];
  nombre: number;
  total: number;
  ouvert: boolean;
  ouvrir: () => void;
  fermer: () => void;
  ajouter: (a: Omit<ArticlePanier, "quantite">, quantite?: number) => void;
  changerQuantite: (priceId: string, quantite: number) => void;
  retirer: (priceId: string) => void;
  vider: () => void;
};

const CLE = "wk-dons-panier";
const MAX = 10;
const Ctx = createContext<Panier | null>(null);

export function PanierProvider({ children }: { children: ReactNode }) {
  const [articles, setArticles] = useState<ArticlePanier[]>([]);
  const [charge, setCharge] = useState(false);
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    try {
      const brut = localStorage.getItem(CLE);
      if (brut) setArticles(JSON.parse(brut));
    } catch {}
    setCharge(true);
  }, []);

  useEffect(() => {
    if (charge) localStorage.setItem(CLE, JSON.stringify(articles));
  }, [articles, charge]);

  const ajouter = useCallback<Panier["ajouter"]>((a, quantite = 1) => {
    setArticles((prev) => {
      const existant = prev.find((x) => x.priceId === a.priceId);
      if (existant) {
        return prev.map((x) => (x.priceId === a.priceId ? { ...x, quantite: Math.min(MAX, x.quantite + quantite) } : x));
      }
      return [...prev, { ...a, quantite: Math.min(MAX, quantite) }];
    });
    setOuvert(true);
  }, []);

  const changerQuantite = useCallback((priceId: string, quantite: number) => {
    setArticles((prev) =>
      quantite <= 0
        ? prev.filter((x) => x.priceId !== priceId)
        : prev.map((x) => (x.priceId === priceId ? { ...x, quantite: Math.min(MAX, quantite) } : x)),
    );
  }, []);

  // Stable, et efface aussi le stockage : appelé depuis /merci, parfois avant que
  // le panier ait été relu depuis localStorage.
  const vider = useCallback(() => {
    try {
      localStorage.removeItem(CLE);
    } catch {}
    setArticles([]);
  }, []);

  const valeur = useMemo<Panier>(
    () => ({
      articles,
      nombre: articles.reduce((n, a) => n + a.quantite, 0),
      total: articles.reduce((n, a) => n + a.quantite * a.prix, 0),
      ouvert,
      ouvrir: () => setOuvert(true),
      fermer: () => setOuvert(false),
      ajouter,
      changerQuantite,
      retirer: (priceId) => changerQuantite(priceId, 0),
      vider,
    }),
    [articles, ouvert, ajouter, changerQuantite, vider],
  );

  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}

export function usePanier(): Panier {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePanier doit être utilisé dans <PanierProvider>");
  return ctx;
}
