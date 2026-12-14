import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Heart, Lock, Truck } from "lucide-react";
import AjouterAuPanier from "@/components/panier/AjouterAuPanier";
import { lireProduit } from "@/lib/products";
import { BOUTIQUE_ACTIVE, euros } from "@/lib/config";
import { ZONES, seuilOffert } from "@/lib/livraison";

export const revalidate = 300;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const produit = await lireProduit((await params).id);
  if (!produit) return { title: "Article introuvable" };
  return {
    title: produit.nom,
    description: produit.description ?? `${produit.nom} — boutique solidaire Workyt`,
    openGraph: produit.image ? { images: [produit.image] } : undefined,
  };
}

export default async function FicheProduit({ params }: Props) {
  if (!BOUTIQUE_ACTIVE) notFound();
  const produit = await lireProduit((await params).id);
  if (!produit) notFound();

  return (
    <section className="mx-auto max-w-site px-4 py-10 sm:px-6 lg:py-16">
      <Link href="/boutique" className="inline-flex items-center gap-2 text-sm font-semibold text-[rgba(26,21,18,0.6)] transition-colors duration-150 can-hover:hover:text-wk-ink">
        <ArrowLeft className="h-4 w-4" /> Boutique
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="grid gap-4">
          <div className="relative aspect-square overflow-hidden rounded-[28px] bg-wk-paper-2">
            {produit.image ? (
              <Image src={produit.image} alt={produit.nom} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            ) : (
              <Image src="/foxy/bonjour.svg" alt="" fill className="object-contain p-20" />
            )}
          </div>
          {produit.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {produit.images.slice(1, 5).map((src, i) => (
                <div key={src} className="relative aspect-square overflow-hidden rounded-2xl bg-wk-paper-2">
                  <Image src={src} alt={`${produit.nom}, vue ${i + 2}`} fill sizes="25vw" className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:pt-6">
          {produit.categorie && <p className="wk-kicker">{produit.categorie}</p>}
          <h1 className="wk-title mt-4 text-[clamp(2.4rem,5vw,4rem)]">{produit.nom}</h1>
          <p className="font-display mt-4 text-3xl">{euros(produit.prix)}</p>
          {produit.description && (
            <p className="mt-6 max-w-[56ch] whitespace-pre-line leading-relaxed text-[rgba(26,21,18,0.7)]">{produit.description}</p>
          )}

          <div className="mt-8 max-w-sm">
            <AjouterAuPanier
              grand
              epuise={produit.epuise}
              article={{ priceId: produit.priceId, produitId: produit.id, nom: produit.nom, prix: produit.prix, image: produit.image, livraison: produit.livraison }}
            />
          </div>

          <ul className="mt-10 space-y-3 border-t border-[rgba(26,21,18,0.1)] pt-6 text-sm text-[rgba(26,21,18,0.7)]">
            <li className="flex gap-3"><Heart className="h-4 w-4 shrink-0 text-wk-accent" /> Les bénéfices financent l&apos;association Workyt.</li>
            {produit.livraison && (
              <li className="flex gap-3">
                <Truck className="h-4 w-4 shrink-0 text-wk-accent" />
                <span>
                  Expédié par les bénévoles · {ZONES.map((z) => {
                    const min = Math.min(...z.options.map((o) => o.montant));
                    const seuil = seuilOffert(z);
                    return `${z.nom} : ${min === 0 ? "gratuit" : euros(min)}${seuil != null ? `, offerte dès ${euros(seuil)}` : ""}`;
                  }).join(" · ")}
                </span>
              </li>
            )}
            <li className="flex gap-3"><Lock className="h-4 w-4 shrink-0 text-wk-accent" /> Paiement sécurisé par Stripe.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
