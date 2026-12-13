/**
 * Photos promotionnelles de l'association.
 *
 * Pour ajouter une vraie photo : la déposer dans public/photos/ (JPG ou WebP,
 * 1600 px de large suffisent) puis renseigner `src`, par ex. "/photos/atelier.jpg".
 * Tant que `src` vaut null, un encart illustré par Foxy prend sa place.
 *
 * Penser à l'autorisation de droit à l'image des personnes visibles
 * (et de leurs parents pour les mineurs).
 */
export type Photo = {
  src: string | null;
  alt: string;
  legende: string;
  lieu?: string;
  foxy: string; // illustration de repli
  teinte: string;
};

export const PHOTOS: Photo[] = [
  {
    src: null,
    alt: "Des bénévoles de Workyt préparent des fiches de révision autour d'une table",
    legende: "Les bénévoles rédigent et relisent chaque fiche",
    foxy: "/foxy/lecture.svg",
    teinte: "#ffe3cf",
  },
  {
    src: null,
    alt: "Des élèves posent leurs questions lors d'une session d'aide aux devoirs",
    legende: "Sessions d'aide aux devoirs",
    foxy: "/foxy/reflechit.svg",
    teinte: "#dcf0f8",
  },
  {
    src: null,
    alt: "Remise des prix du Workyt Award",
    legende: "Le Workyt Award récompense les élèves",
    foxy: "/foxy/diplome.svg",
    teinte: "#fff0cc",
  },
  {
    src: null,
    alt: "L'équipe Workyt réunie lors d'un événement de l'association",
    legende: "Une équipe 100 % bénévole",
    foxy: "/foxy/bravo.svg",
    teinte: "#e3f5d9",
  },
  {
    src: null,
    alt: "Un élève révise sur workyt.fr depuis son téléphone",
    legende: "Des cours accessibles partout, gratuitement",
    foxy: "/foxy/serie.svg",
    teinte: "#f5efe3",
  },
];
