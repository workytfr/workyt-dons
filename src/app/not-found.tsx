import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <Image src="/foxy/oups.svg" alt="" width={160} height={160} />
      <h1 className="wk-title mt-8 text-5xl">Page introuvable</h1>
      <p className="mt-4 text-[rgba(26,21,18,0.65)]">Foxy a cherché partout, sans succès.</p>
      <Link href="/" className="wk-btn-ink mt-8">Retour à l&apos;accueil</Link>
    </section>
  );
}
