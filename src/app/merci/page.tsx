import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type Stripe from "stripe";
import { stripe, isStripeConfigured } from "@/lib/stripe";
import { euros, WORKYT_URL } from "@/lib/config";
import ViderPanier from "./ViderPanier";

export const metadata: Metadata = { title: "Merci !", robots: { index: false } };

type Props = { searchParams: Promise<{ session_id?: string }> };

async function lireSession(id?: string): Promise<Stripe.Checkout.Session | null> {
  if (!id || !/^cs_[A-Za-z0-9_]+$/.test(id) || !isStripeConfigured()) return null;
  try {
    return await stripe().checkout.sessions.retrieve(id);
  } catch {
    return null;
  }
}

export default async function Merci({ searchParams }: Props) {
  const session = await lireSession((await searchParams).session_id);
  const paye = session && session.status === "complete";
  const boutique = session?.metadata?.type === "boutique";
  const mensuel = session?.metadata?.frequence === "mensuel";
  const prenom = session?.customer_details?.name?.split(" ")[0];
  const montant = session?.amount_total != null ? euros(session.amount_total) : null;

  return (
    <section className="wk-notebook wk-grain relative overflow-hidden">
      {boutique && paye && <ViderPanier />}
      <div className="relative mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:py-28">
        <Image src={paye ? "/foxy/bravo.svg" : "/foxy/oups.svg"} alt="" width={180} height={180} className="wk-rise" priority />
        {paye ? (
          <>
            <h1 className="wk-title wk-rise mt-8 text-[clamp(2.6rem,7vw,4.5rem)]" style={{ animationDelay: "0.08s" }}>
              Merci{prenom ? ` ${prenom}` : ""}&nbsp;!
            </h1>
            <p className="wk-rise mt-6 max-w-[46ch] text-lg leading-relaxed text-[rgba(26,21,18,0.7)]" style={{ animationDelay: "0.16s" }}>
              {boutique
                ? `Ta commande${montant ? ` de ${montant}` : ""} est bien enregistrée. Les bénévoles la préparent, et tous les bénéfices vont à l'association.`
                : mensuel
                  ? `Ton soutien de ${montant ?? ""} par mois est en place. Grâce à toi, Workyt peut prévoir et rester gratuit.`
                  : `Ton don${montant ? ` de ${montant}` : ""} est bien arrivé. Il aide des élèves à apprendre gratuitement, partout en France.`}
            </p>
            <p className="wk-rise mt-3 text-sm text-[rgba(26,21,18,0.55)]" style={{ animationDelay: "0.2s" }}>
              Un reçu t&apos;a été envoyé par e-mail{session?.customer_details?.email ? ` à ${session.customer_details.email}` : ""}.
            </p>
          </>
        ) : (
          <>
            <h1 className="wk-title mt-8 text-5xl">Paiement non finalisé</h1>
            <p className="mt-5 max-w-[42ch] text-[rgba(26,21,18,0.7)]">
              On n&apos;a pas trouvé de paiement terminé. Si tu as été débité, pas d&apos;inquiétude : tu recevras un e-mail de confirmation.
            </p>
          </>
        )}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a href={WORKYT_URL} className="wk-btn-ink">
            Retour sur workyt.fr <ArrowRight className="h-4 w-4" />
          </a>
          {!paye && <Link href="/#don" className="wk-btn-ghost">Réessayer</Link>}
        </div>
      </div>
    </section>
  );
}
