"use client";

import { useId, useState } from "react";
import { Heart, LoaderCircle, Lock, Repeat } from "lucide-react";
import { DON_MAX, DON_MIN, MONTANTS_MENSUELS, MONTANTS_PONCTUELS, RECU_FISCAL } from "@/lib/config";

type Frequence = "ponctuel" | "mensuel";

function formatEuros(n: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
}

export default function DonForm() {
  const [frequence, setFrequence] = useState<Frequence>("ponctuel");
  const [preset, setPreset] = useState<number | null>(20);
  const [libre, setLibre] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const idLibre = useId();

  const montants = frequence === "mensuel" ? MONTANTS_MENSUELS : MONTANTS_PONCTUELS;
  const montant = libre ? Number(libre.replace(",", ".")) : preset ?? 0;
  const valide = Number.isFinite(montant) && montant * 100 >= DON_MIN && montant * 100 <= DON_MAX;

  function changerFrequence(f: Frequence) {
    setFrequence(f);
    setLibre("");
    setPreset(f === "mensuel" ? 10 : 20);
  }

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!valide) {
      setErreur(`Choisis un montant entre ${DON_MIN / 100} € et ${(DON_MAX / 100).toLocaleString("fr-FR")} €.`);
      return;
    }
    setEnvoi(true);
    setErreur(null);
    try {
      const res = await fetch("/api/checkout/don", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ montant, frequence }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.erreur ?? "Paiement indisponible.");
      window.location.assign(data.url);
    } catch (err) {
      setErreur(err instanceof Error ? err.message : "Paiement indisponible.");
      setEnvoi(false);
    }
  }

  return (
    <form onSubmit={envoyer} className="wk-card p-5 sm:p-7" aria-label="Faire un don">
      <div className="relative grid grid-cols-2 rounded-full bg-wk-paper-2 p-1 text-sm font-semibold" role="radiogroup" aria-label="Fréquence du don">
        {/* Pastille qui glisse sous l'option choisie : translateX(100%) = sa
            propre largeur, donc exactement une colonne. */}
        <span
          aria-hidden
          className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-sm transition-transform duration-[250ms] ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none ${
            frequence === "mensuel" ? "translate-x-full" : "translate-x-0"
          }`}
        />
        {(["ponctuel", "mensuel"] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={frequence === f}
            onClick={() => changerFrequence(f)}
            className={`relative z-10 flex items-center justify-center gap-2 rounded-full py-2.5 transition-colors duration-200 ease-out ${
              frequence === f ? "text-wk-ink" : "text-[rgba(26,21,18,0.55)] can-hover:hover:text-wk-ink"
            }`}
          >
            {f === "mensuel" ? <Repeat className="h-4 w-4" /> : <Heart className="h-4 w-4" />}
            {f === "mensuel" ? "Chaque mois" : "Une fois"}
          </button>
        ))}
      </div>

      <fieldset className="mt-6">
        <legend className="font-mono text-[11px] uppercase tracking-[0.18em] text-[rgba(26,21,18,0.5)]">Montant</legend>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {montants.map((m) => {
            const actif = !libre && preset === m;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={actif}
                onClick={() => {
                  setPreset(m);
                  setLibre("");
                }}
                className={`rounded-2xl border py-3.5 font-display text-xl transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.97] ${
                  actif
                    ? "border-wk-accent bg-[rgba(255,106,26,0.08)] text-wk-ink"
                    : "border-[rgba(26,21,18,0.12)] bg-white can-hover:hover:border-[rgba(26,21,18,0.3)]"
                }`}
              >
                {m} €
              </button>
            );
          })}
        </div>
        <label htmlFor={idLibre} className="mt-3 flex items-center rounded-2xl border border-[rgba(26,21,18,0.12)] bg-white px-4 transition-colors duration-150 ease-out focus-within:border-wk-accent">
          <span className="sr-only">Autre montant en euros</span>
          <input
            id={idLibre}
            inputMode="decimal"
            placeholder="Autre montant"
            value={libre}
            onChange={(e) => setLibre(e.target.value.replace(/[^\d.,]/g, "").slice(0, 8))}
            className="w-full bg-transparent py-3.5 text-base outline-none placeholder:text-[rgba(26,21,18,0.4)]"
          />
          <span className="font-semibold text-[rgba(26,21,18,0.5)]">€{frequence === "mensuel" ? "/mois" : ""}</span>
        </label>
      </fieldset>

      {RECU_FISCAL && valide && (
        <p className="mt-4 rounded-2xl bg-[rgba(126,217,87,0.14)] px-4 py-3 text-sm leading-relaxed">
          Après réduction d&apos;impôt de 66 %, ce don ne vous coûte que{" "}
          <strong>{formatEuros(Math.round(montant * 34) / 100)}</strong>
          {frequence === "mensuel" ? " par mois" : ""}.
        </p>
      )}

      {erreur && (
        <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {erreur}
        </p>
      )}

      <button type="submit" disabled={envoi} className="wk-btn-orange mt-6 w-full text-base">
        {envoi ? <LoaderCircle className="h-5 w-5 animate-[spin_700ms_linear_infinite]" /> : <Heart className="h-5 w-5" fill="currentColor" />}
        {envoi
          ? "Ouverture du paiement…"
          : valide
            ? `Donner ${formatEuros(montant)}${frequence === "mensuel" ? " par mois" : ""}`
            : "Donner"}
      </button>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[rgba(26,21,18,0.5)]">
        <Lock className="h-3.5 w-3.5" /> Paiement sécurisé par Stripe · carte, Apple Pay, Google Pay
      </p>
      {frequence === "mensuel" && (
        <p className="mt-1 text-center text-xs text-[rgba(26,21,18,0.5)]">Sans engagement, arrêtable à tout moment.</p>
      )}
    </form>
  );
}
