import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Heart } from "lucide-react";
import PanierBouton from "./panier/PanierBouton";
import { WORKYT_URL } from "@/lib/config";

export default function Header({ boutique }: { boutique: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(26,21,18,0.08)] bg-[rgba(253,250,244,0.82)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-site items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3" aria-label="Workyt Dons — accueil">
          <Image src="/workyt-logo-26.svg" alt="Workyt" width={118} height={25} priority className="h-6 w-auto" />
          <span className="font-mono hidden rounded-full bg-wk-ink px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-wk-paper sm:inline">
            dons
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm font-semibold sm:gap-2" aria-label="Navigation principale">
          <Link href="/#impact" className="hidden rounded-full px-3 py-2 text-[rgba(26,21,18,0.7)] transition-colors duration-150 can-hover:hover:text-wk-ink md:inline">
            À quoi sert un don
          </Link>
          {boutique && (
            <Link href="/boutique" className="rounded-full px-3 py-2 text-[rgba(26,21,18,0.7)] transition-colors duration-150 can-hover:hover:text-wk-ink">
              Boutique
            </Link>
          )}
          <a href={WORKYT_URL} className="hidden items-center gap-1 rounded-full px-3 py-2 text-[rgba(26,21,18,0.7)] transition-colors duration-150 can-hover:hover:text-wk-ink lg:inline-flex">
            workyt.fr <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          {boutique && <PanierBouton />}
          <Link href="/#don" className="wk-btn-orange whitespace-nowrap !px-4 !py-2 text-sm">
            <Heart className="h-4 w-4" fill="currentColor" /> <span className="sm:hidden">Don</span><span className="hidden sm:inline">Faire un don</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
