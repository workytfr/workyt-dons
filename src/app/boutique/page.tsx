import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Heart, Truck } from "lucide-react";
import ProduitCarte from "@/components/ProduitCarte";
import { listerProduits } from "@/lib/products";
import { BOUTIQUE_ACTIVE, euros } from "@/lib/config";
import { ZONES, seuilOffert } from "@/lib/livraison";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Boutique solidaire",
  description: "Goodies et objets aux couleurs de Workyt. Chaque achat finance l'entraide scolaire gratuite.",
};

export default async function Boutique() {
  if (!BOUTIQUE_ACTIVE) notFound();
  const produits = await listerProduits();
  const categories = [...new Set(produits.map((p) => p.categorie).filter(Boolean))] as string[];

  return (
    <>
      <section className="wk-notebook wk-grain relative overflow-hidden">
        <div className="relative mx-auto flex max-w-site flex-wrap items-end justify-between gap-8 px-4 pb-14 pt-14 sm:px-6 lg:pt-20">
          <div>
            <p className="wk-kicker wk-rise">Boutique solidaire</p>
            <h1 className="wk-title wk-rise mt-6 text-[clamp(2.6rem,7vw,5rem)]" style={{ animationDelay: "0.08s" }}>
              Des goodies <span className="italic text-[rgba(26,21,18,0.45)]">qui financent</span>
              <br /> des cours gratuits.
            </h1>
            <ul className="wk-rise mt-8 flex flex-wrap gap-2" style={{ animationDelay: "0.16s" }}>
              <li className="wk-chip"><Heart className="h-3.5 w-3.5 text-wk-accent" /> Bénéfices reversés à l&apos;asso</li>
              <li className="wk-chip"><Truck className="h-3.5 w-3.5 text-wk-accent" /> {seuilOffert(ZONES[0]) != null ? `Livraison offerte dès ${euros(seuilOffert(ZONES[0])!)} en France` : "Livraison en France"}</li>
              <li className="wk-chip">Envoi aussi en Belgique, au Luxembourg et en Suisse</li>
            </ul>
          </div>
          <Image src="/foxy/points.svg" alt="" width={160} height={160} className="wk-float hidden h-36 w-36 md:block" />
        </div>
      </section>

      <section className="mx-auto max-w-site px-4 py-14 sm:px-6">
        {produits.length === 0 ? (
          <div className="wk-card mx-auto flex max-w-xl flex-col items-center px-8 py-14 text-center">
            <Image src="/foxy/pause.svg" alt="" width={140} height={140} />
            <h2 className="font-display mt-6 text-3xl">La boutique se prépare</h2>
            <p className="mt-3 text-[rgba(26,21,18,0.65)]">Les premiers articles arrivent bientôt. En attendant, un don aide tout autant&nbsp;!</p>
            <Link href="/#don" className="wk-btn-orange mt-8">
              <Heart className="h-4 w-4" fill="currentColor" /> Faire un don
            </Link>
          </div>
        ) : (
          <>
            {categories.length > 1 && (
              <nav className="mb-10 flex flex-wrap gap-2" aria-label="Catégories">
                {categories.map((c) => (
                  <a key={c} href={`#${encodeURIComponent(c)}`} className="wk-chip can-hover:hover:border-wk-accent">{c}</a>
                ))}
              </nav>
            )}
            {(categories.length > 1 ? categories : [null]).map((cat) => {
              const liste = cat ? produits.filter((p) => p.categorie === cat) : produits;
              return (
                <div key={cat ?? "tous"} id={cat ? encodeURIComponent(cat) : undefined} className="mb-16 scroll-mt-24 last:mb-0">
                  {cat && <h2 className="font-display mb-6 text-3xl">{cat}</h2>}
                  <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                    {liste.map((p) => <ProduitCarte key={p.id} produit={p} />)}
                  </div>
                </div>
              );
            })}
            {categories.length > 1 && produits.some((p) => !p.categorie) && (
              <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {produits.filter((p) => !p.categorie).map((p) => <ProduitCarte key={p.id} produit={p} />)}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
