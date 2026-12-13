"use client";

import { useEffect } from "react";
import { usePanier } from "@/components/panier/PanierProvider";

/** Vide le panier une fois la commande payée. */
export default function ViderPanier() {
  const { vider } = usePanier();
  useEffect(() => vider(), [vider]);
  return null;
}
