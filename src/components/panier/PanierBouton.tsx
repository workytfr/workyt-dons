"use client";

import { ShoppingBag } from "lucide-react";
import { usePanier } from "./PanierProvider";

export default function PanierBouton() {
  const { nombre, ouvrir } = usePanier();
  return (
    <button
      type="button"
      onClick={ouvrir}
      className="relative grid h-10 w-10 place-items-center rounded-full transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.92] text-[rgba(26,21,18,0.75)] can-hover:hover:bg-white can-hover:hover:text-wk-ink"
      aria-label={nombre ? `Ouvrir le panier (${nombre} article${nombre > 1 ? "s" : ""})` : "Ouvrir le panier"}
    >
      <ShoppingBag className="h-5 w-5" />
      {nombre > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-wk-accent px-1 text-[11px] font-bold text-white">
          {nombre}
        </span>
      )}
    </button>
  );
}
