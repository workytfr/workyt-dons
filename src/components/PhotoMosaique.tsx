import Image from "next/image";
import { Camera } from "lucide-react";
import { PHOTOS, type Photo } from "@/data/photos";

// Disposition éditoriale : une grande photo et quatre plus petites, légèrement
// décalées pour que la mosaïque ne ressemble pas à une grille de vignettes.
const PLACEMENTS = [
  "sm:col-span-2 sm:row-span-2 aspect-[4/3] sm:aspect-auto",
  "aspect-[4/3] sm:rotate-[1deg]",
  "aspect-[4/3] sm:-rotate-[1.2deg]",
  "aspect-[4/3] sm:-rotate-[0.6deg]",
  "aspect-[4/3] sm:rotate-[0.8deg]",
];

function Cadre({ photo, className, priorite }: { photo: Photo; className: string; priorite?: boolean }) {
  return (
    <figure className={`group relative overflow-hidden rounded-[24px] border-[6px] border-white bg-white shadow-[0_18px_40px_-20px_rgba(26,21,18,0.35)] ${className}`}>
      {photo.src ? (
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          priority={priorite}
          sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-[400ms] ease-[cubic-bezier(0.23,1,0.32,1)] can-hover:group-hover:scale-[1.03]"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center" style={{ background: photo.teinte }} role="img" aria-label={photo.alt}>
          <Image src={photo.foxy} alt="" width={180} height={180} className="h-auto w-[38%] max-w-[180px]" />
          <span className="font-mono absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-[rgba(26,21,18,0.55)]">
            <Camera className="h-3 w-3" /> photo à venir
          </span>
        </div>
      )}
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(26,21,18,0.72)] to-transparent px-4 pb-3 pt-10 text-sm font-semibold text-white">
        {photo.legende}
        {photo.lieu && <span className="block text-xs font-normal text-white/70">{photo.lieu}</span>}
      </figcaption>
    </figure>
  );
}

export default function PhotoMosaique() {
  return (
    <div className="grid gap-4 sm:grid-cols-4 sm:grid-rows-2 sm:[grid-auto-rows:minmax(0,1fr)]">
      {PHOTOS.slice(0, 5).map((p, i) => (
        <Cadre key={p.legende} photo={p} className={PLACEMENTS[i]} priorite={i === 0} />
      ))}
    </div>
  );
}
