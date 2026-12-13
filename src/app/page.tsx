import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Server, ShieldCheck, Sparkles, Trophy, Users } from "lucide-react";
import DonForm from "@/components/DonForm";
import PhotoMosaique from "@/components/PhotoMosaique";
import ProduitCarte from "@/components/ProduitCarte";
import { listerProduits } from "@/lib/products";
import { BOUTIQUE_ACTIVE, CONTACT_EMAIL, PORTAIL_URL, RECU_FISCAL } from "@/lib/config";

// Le catalogue Stripe est relu au plus toutes les 5 minutes.
export const revalidate = 300;

const PROMESSES = [
  { value: "0 €", label: "pour les élèves, toujours" },
  { value: "0", label: "publicité, jamais" },
  { value: "100 %", label: "bénévole · asso 1901" },
  { value: "∞", label: "entraide ouverte" },
];

const USAGES = [
  { icon: Server, titre: "Garder le site en ligne", texte: "Serveurs, base de données, stockage des fiches et des vidéos : c'est notre premier poste de dépense." },
  { icon: BookOpen, titre: "Écrire de nouveaux cours", texte: "Des outils et des ressources pour que les bénévoles rédigent, relisent et illustrent les contenus." },
  { icon: Trophy, titre: "Récompenser les élèves", texte: "Le Workyt Award, les défis et les petites récompenses qui donnent envie de s'accrocher." },
  { icon: Users, titre: "Faire grandir la communauté", texte: "Événements, accompagnement 1-à-1 et formation des bénévoles qui aident sur le forum." },
];

export default async function Accueil() {
  const produits = BOUTIQUE_ACTIVE ? (await listerProduits()).slice(0, 3) : [];

  const faq = [
    {
      q: "Le paiement est-il sécurisé ?",
      a: "Oui. Le paiement se fait sur une page Stripe, l'un des prestataires de paiement les plus utilisés au monde. Workyt ne voit jamais ton numéro de carte.",
    },
    RECU_FISCAL
      ? {
          q: "Vais-je recevoir un reçu fiscal ?",
          a: "Oui. Workyt est habilitée à délivrer des reçus fiscaux : ton don ouvre droit à une réduction d'impôt de 66 % de son montant, dans la limite de 20 % du revenu imposable.",
        }
      : {
          q: "Vais-je recevoir un reçu ?",
          a: "Tu reçois un reçu de paiement par e-mail juste après ton don. Il ne s'agit pas d'un reçu fiscal ouvrant droit à une réduction d'impôt.",
        },
    {
      q: "Comment arrêter mon don mensuel ?",
      a: PORTAIL_URL
        ? "Depuis ton espace donateur (lien ci-dessous), en saisissant l'adresse e-mail utilisée pour le don. Sans engagement, aucune justification demandée."
        : `Écris-nous à ${CONTACT_EMAIL} et on l'arrête tout de suite. Sans engagement, aucune justification demandée.`,
    },
    {
      q: "Combien Workyt reçoit réellement ?",
      a: "Stripe prélève une petite commission par paiement, sans abonnement ni frais fixes mensuels. Tout le reste va à l'association.",
    },
  ];

  return (
    <>
      {/* ---------------- Hero + formulaire ---------------- */}
      <section id="don" className="wk-notebook wk-grain relative overflow-hidden scroll-mt-16">
        <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,181,71,0.35),transparent_65%)]" />
        <div className="relative mx-auto grid max-w-site items-center gap-12 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-10 lg:pt-20">
          <div className="lg:col-span-7">
            <p className="wk-kicker wk-rise">Soutenir l&apos;association Workyt</p>
            <h1 className="wk-title mt-6 text-[clamp(2.6rem,6.4vw,4.9rem)]">
              <span className="wk-rise block" style={{ animationDelay: "0.06s" }}>Chaque don garde</span>
              <span className="wk-rise block italic text-[rgba(26,21,18,0.45)]" style={{ animationDelay: "0.12s" }}>l&apos;école gratuite</span>
              <span className="wk-rise block" style={{ animationDelay: "0.18s" }}>
                <span className="relative inline-block">
                  <span className="relative z-10">pour tous</span>
                  <svg className="absolute -bottom-1 left-0 h-[0.16em] w-full" viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden>
                    <path className="wk-draw" d="M2 10 C 80 2, 180 14, 398 6" stroke="var(--wk-accent)" strokeWidth="6" fill="none" strokeLinecap="round" />
                  </svg>
                </span>
                .
              </span>
            </h1>
            <p className="wk-rise mt-8 max-w-[48ch] text-lg leading-relaxed text-[rgba(26,21,18,0.68)]" style={{ animationDelay: "0.24s" }}>
              Cours, fiches de révision et forum d&apos;aide aux devoirs, écrits par des bénévoles. Pas d&apos;abonnement,
              pas de pub, pas de version premium : l&apos;association vit de vos dons.
            </p>

          </div>

          <div className="wk-rise relative lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1" style={{ animationDelay: "0.12s" }}>
            <Image src="/foxy/bonjour.svg" alt="" width={120} height={120} className="wk-float absolute -top-16 right-4 z-10 h-24 w-24 sm:h-28 sm:w-28" priority />
            <DonForm />
          </div>

          <ul className="wk-rise grid max-w-xl lg:col-span-7 lg:row-start-2 lg:self-start grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4" style={{ animationDelay: "0.3s" }}>
              {PROMESSES.map((p) => (
                <li key={p.label} className="border-t border-[rgba(26,21,18,0.15)] pt-3">
                  <p className="font-display text-3xl leading-none">{p.value}</p>
                  <p className="mt-1.5 text-xs leading-snug text-[rgba(26,21,18,0.55)]">{p.label}</p>
                </li>
              ))}
            </ul>
        </div>
      </section>

      {/* ---------------- À quoi sert un don ---------------- */}
      <section id="impact" className="mx-auto max-w-site scroll-mt-20 px-4 py-20 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="wk-kicker">Où va ton don</p>
            <h2 className="wk-title mt-5 text-5xl">Concrètement, <span className="italic text-[rgba(26,21,18,0.45)]">ça finance quoi&nbsp;?</span></h2>
            <p className="mt-5 max-w-[40ch] text-[rgba(26,21,18,0.65)]">
              Aucun salaire à payer : tout le monde est bénévole. Les dons servent à faire tourner la plateforme et à la faire grandir.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {USAGES.map(({ icon: Icon, titre, texte }, i) => (
              <li key={titre} className="wk-card p-6">
                <span
                  className="grid h-11 w-11 place-items-center rounded-2xl"
                  style={{ background: ["#ffe3cf", "#dcf0f8", "#fff0cc", "#e3f5d9"][i] }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display mt-5 text-2xl leading-tight">{titre}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[rgba(26,21,18,0.65)]">{texte}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------- Photos ---------------- */}
      <section className="bg-wk-paper-2/60 py-20">
        <div className="mx-auto max-w-site px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="wk-kicker">La vie de l&apos;asso</p>
              <h2 className="wk-title mt-5 text-5xl">Derrière l&apos;écran, <span className="italic text-[rgba(26,21,18,0.45)]">des gens.</span></h2>
            </div>
            <p className="max-w-[44ch] text-[rgba(26,21,18,0.65)]">
              Élèves, étudiants, profs, parents : des bénévoles qui donnent un peu de leur temps pour que personne ne reste bloqué sur un exercice.
            </p>
          </div>
          <div className="mt-12">
            <PhotoMosaique />
          </div>
        </div>
      </section>

      {/* ---------------- Boutique ---------------- */}
      {BOUTIQUE_ACTIVE && produits.length > 0 && (
        <section className="mx-auto max-w-site px-4 py-20 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="wk-kicker">Boutique solidaire</p>
              <h2 className="wk-title mt-5 text-5xl">Soutenir, <span className="italic text-[rgba(26,21,18,0.45)]">et le porter.</span></h2>
            </div>
            <Link href="/boutique" className="wk-btn-ghost">
              Toute la boutique <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {produits.map((p) => <ProduitCarte key={p.id} produit={p} />)}
          </div>
        </section>
      )}

      {/* ---------------- FAQ ---------------- */}
      <section className="mx-auto grid max-w-site gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="wk-kicker">Questions</p>
          <h2 className="wk-title mt-5 text-5xl">Avant de <span className="italic text-[rgba(26,21,18,0.45)]">donner.</span></h2>
          <p className="mt-5 flex items-center gap-2 text-sm text-[rgba(26,21,18,0.6)]">
            <ShieldCheck className="h-4 w-4 text-wk-accent" /> Paiement chiffré, géré par Stripe.
          </p>
        </div>
        <div className="lg:col-span-8">
          {faq.map((f) => (
            <details key={f.q} className="group border-b border-[rgba(26,21,18,0.12)] py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-xl">
                {f.q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[rgba(26,21,18,0.15)] text-lg transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-[62ch] leading-relaxed text-[rgba(26,21,18,0.68)]">{f.a}</p>
            </details>
          ))}
          {PORTAIL_URL && (
            <a href={PORTAIL_URL} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-wk-accent can-hover:hover:underline">
              Gérer mon don mensuel <ArrowRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </section>

      {/* ---------------- Appel final ---------------- */}
      <section className="mx-auto max-w-site px-4 sm:px-6">
        <div className="wk-grain relative overflow-hidden rounded-[36px] bg-wk-accent px-6 py-16 text-white sm:px-14">
          <Image src="/foxy/bravo.svg" alt="" width={220} height={220} className="pointer-events-none absolute -bottom-6 right-4 hidden h-48 w-48 sm:block lg:right-16 lg:h-56 lg:w-56" />
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/75">
            <Sparkles className="mr-2 inline h-3.5 w-3.5" />Même 5 €, ça compte
          </p>
          <h2 className="wk-title mt-5 max-w-[16ch] text-[clamp(2.4rem,5vw,4rem)]">Aide un élève à ne plus rester bloqué.</h2>
          <Link href="/#don" className="wk-btn mt-8 bg-white text-wk-ink shadow-[0_4px_0_rgba(26,21,18,0.25)] can-hover:hover:-translate-y-0.5 active:scale-[0.97]">
            Je fais un don <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
