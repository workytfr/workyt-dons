"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LoaderCircle, Lock, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { meilleureOption, seuilOffert, trouverZone, ZONE_PAR_DEFAUT, ZONES } from "@/lib/livraison";
import { usePanier } from "./PanierProvider";
import { euros } from "@/lib/config";

export default function PanierTiroir() {
  const { articles, total, ouvert, fermer, changerQuantite, retirer } = usePanier();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [zoneId, setZoneId] = useState(ZONE_PAR_DEFAUT);
  const zone = trouverZone(zoneId) ?? ZONES[0];
  const aExpedier = articles.some((a) => a.livraison !== false);
  const port = aExpedier ? meilleureOption(zone, total) : null;
  const seuil = aExpedier ? seuilOffert(zone) : null;
  const reste = seuil != null ? Math.max(0, seuil - total) : 0;
  const fermerRef = useRef<HTMLButtonElement>(null);
  const declencheur = useRef<Element | null>(null);

  useEffect(() => {
    if (!ouvert) return;
    // Focus dans le tiroir à l'ouverture, rendu au déclencheur à la fermeture.
    declencheur.current = document.activeElement;
    fermerRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      (declencheur.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [ouvert, fermer]);

  async function payer() {
    setEnvoi(true);
    setErreur(null);
    try {
      const res = await fetch("/api/checkout/boutique", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zone: zone.id, lignes: articles.map((a) => ({ priceId: a.priceId, quantite: a.quantite })) }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.erreur ?? "Paiement indisponible.");
      window.location.assign(data.url);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Paiement indisponible.");
      setEnvoi(false);
    }
  }

  return (
    <div
      className="wk-sheet fixed inset-0 z-50"
      data-open={ouvert}
      inert={!ouvert}
      role="dialog"
      aria-modal="true"
      aria-label="Panier"
      aria-hidden={!ouvert}
    >
      <button type="button" tabIndex={-1} aria-label="Fermer le panier" onClick={fermer} className="wk-overlay absolute inset-0 bg-[rgba(26,21,18,0.35)]" />
      <aside className="wk-drawer absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-wk-paper shadow-2xl">
        <div className="flex items-center justify-between border-b border-[rgba(26,21,18,0.08)] px-5 py-4">
          <h2 className="font-display text-2xl">Ton panier</h2>
          <button ref={fermerRef} type="button" onClick={fermer} className="grid h-9 w-9 place-items-center rounded-full transition-[background-color,transform] duration-150 ease-out active:scale-[0.92] can-hover:hover:bg-white" aria-label="Fermer">
            <X className="h-5 w-5" />
          </button>
        </div>

        {articles.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <Image src="/foxy/cherche.svg" alt="" width={120} height={120} />
            <p className="text-[rgba(26,21,18,0.65)]">Ton panier est vide pour l&apos;instant.</p>
            <Link href="/boutique" onClick={fermer} className="wk-btn-ink">
              <ShoppingBag className="h-4 w-4" /> Voir la boutique
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-[rgba(26,21,18,0.08)] overflow-y-auto px-5">
              {articles.map((a) => (
                <li key={a.priceId} className="flex gap-4 py-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-wk-paper-2">
                    {a.image ? (
                      <Image src={a.image} alt="" fill sizes="80px" className="object-cover" />
                    ) : (
                      <Image src="/foxy/bonjour.svg" alt="" fill sizes="80px" className="object-contain p-2" />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold leading-snug">{a.nom}</p>
                      <button type="button" onClick={() => retirer(a.priceId)} className="text-[rgba(26,21,18,0.45)] transition-colors duration-150 can-hover:hover:text-wk-accent" aria-label={`Retirer ${a.nom}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm text-[rgba(26,21,18,0.6)]">{euros(a.prix)}</p>
                    <div className="mt-auto flex items-center gap-2 pt-2">
                      <button type="button" onClick={() => changerQuantite(a.priceId, a.quantite - 1)} className="grid h-8 w-8 place-items-center rounded-full border border-[rgba(26,21,18,0.15)] bg-white transition-transform duration-150 ease-out active:scale-[0.92]" aria-label="Retirer un exemplaire">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center font-semibold tabular-nums" aria-live="polite">{a.quantite}</span>
                      <button type="button" onClick={() => changerQuantite(a.priceId, a.quantite + 1)} disabled={a.quantite >= 10} className="grid h-8 w-8 place-items-center rounded-full border border-[rgba(26,21,18,0.15)] bg-white transition-transform duration-150 ease-out enabled:active:scale-[0.92] disabled:opacity-40" aria-label="Ajouter un exemplaire">
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-[rgba(26,21,18,0.08)] px-5 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-[rgba(26,21,18,0.6)]">Sous-total</span>
                <span className="font-semibold">{euros(total)}</span>
              </div>

              {port && (
                <>
                  <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                    <label htmlFor="zone-livraison" className="flex items-center gap-2 text-[rgba(26,21,18,0.6)]">
                      <Truck className="h-4 w-4" /> Livraison
                    </label>
                    <span className={port.montant === 0 ? "font-semibold text-[#3f8f1f]" : "font-semibold"}>
                      {port.montant === 0 ? "Offerte" : euros(port.montant)}
                    </span>
                  </div>
                  <select
                    id="zone-livraison"
                    value={zone.id}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[rgba(26,21,18,0.12)] bg-white px-3 py-2 text-base sm:text-sm"
                  >
                    {ZONES.map((z) => (
                      <option key={z.id} value={z.id}>{z.nom}</option>
                    ))}
                  </select>

                  {seuil != null && (
                    <div className="mt-3">
                      <p className="text-xs text-[rgba(26,21,18,0.6)]">
                        {reste > 0 ? (
                          <>Plus que <strong className="text-wk-ink">{euros(reste)}</strong> pour la livraison offerte.</>
                        ) : (
                          <>Livraison offerte débloquée 🎉</>
                        )}
                      </p>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-wk-paper-2" aria-hidden>
                        {/* scaleX plutôt que width : animé sans recalcul de mise en page */}
                        <div
                          className="h-full origin-left rounded-full bg-wk-accent transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                          style={{ transform: `scaleX(${Math.min(1, total / seuil)})` }}
                        />
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="mt-4 flex items-baseline justify-between border-t border-dashed border-[rgba(26,21,18,0.15)] pt-3">
                <span className="text-sm font-semibold">Total</span>
                <span className="font-display text-2xl">{euros(total + (port?.montant ?? 0))}</span>
              </div>
              {erreur && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{erreur}</p>}
              <button type="button" onClick={payer} disabled={envoi} className="wk-btn-orange mt-4 w-full">
                {envoi ? <LoaderCircle className="h-4 w-4 animate-[spin_700ms_linear_infinite]" /> : <Lock className="h-4 w-4" />}
                {envoi ? "Ouverture du paiement…" : "Payer en toute sécurité"}
              </button>
              <p className="mt-3 text-center text-xs text-[rgba(26,21,18,0.5)]">
                Tous les bénéfices financent l&apos;association.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
