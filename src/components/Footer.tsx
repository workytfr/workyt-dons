import Link from "next/link";
import Image from "next/image";
import { CONTACT_EMAIL, WORKYT_URL } from "@/lib/config";

export default function Footer({ boutique }: { boutique: boolean }) {
  return (
    <footer className="mt-24 bg-wk-ink text-wk-paper">
      <div className="mx-auto grid max-w-site gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Image src="/workyt-logo-26.svg" alt="Workyt" width={130} height={28} className="h-7 w-auto brightness-0 invert" />
          <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-white/65">
            Association loi 1901 qui rend l&apos;entraide scolaire gratuite : cours, fiches de révision et forum,
            écrits par des bénévoles. Sans publicité, sans abonnement.
          </p>
          <p className="font-mono mt-6 text-[11px] uppercase tracking-[0.18em] text-white/40">
            Paiements sécurisés par Stripe
          </p>
        </div>

        <div>
          <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">Soutenir</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/#don" className="text-white/80 transition-colors duration-150 can-hover:hover:text-white">Faire un don</Link></li>
            {boutique && <li><Link href="/boutique" className="text-white/80 transition-colors duration-150 can-hover:hover:text-white">Boutique solidaire</Link></li>}
            <li><a href={`${WORKYT_URL}/adhesion`} className="text-white/80 transition-colors duration-150 can-hover:hover:text-white">Adhérer à l&apos;association</a></li>
            <li><a href={`mailto:${CONTACT_EMAIL}`} className="text-white/80 transition-colors duration-150 can-hover:hover:text-white">{CONTACT_EMAIL}</a></li>
          </ul>
        </div>

        <div>
          <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">Informations</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {boutique && <li><Link href="/cgv" className="text-white/80 transition-colors duration-150 can-hover:hover:text-white">Conditions générales de vente</Link></li>}
            <li><a href={`${WORKYT_URL}/mentions-legales`} className="text-white/80 transition-colors duration-150 can-hover:hover:text-white">Mentions légales</a></li>
            <li><a href={`${WORKYT_URL}/politique-confidentialite`} className="text-white/80 transition-colors duration-150 can-hover:hover:text-white">Confidentialité</a></li>
            <li><a href={WORKYT_URL} className="text-white/80 transition-colors duration-150 can-hover:hover:text-white">Retour sur workyt.fr</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-site px-4 py-5 text-xs text-white/40 sm:px-6">© {new Date().getFullYear()} Workyt — association loi 1901</p>
      </div>
    </footer>
  );
}
