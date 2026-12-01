import type { Locale } from "@/lib/i18n";
import type { CatalogVideo } from "./cgi";
import { img } from "./media";

/**
 * Videojuegos (catálogo de la página VR/Juegos y categoría "VR/Juegos" de Proyectos),
 * tomados de la página anterior (miesgroup3d.com/video-juegos): videos de Vimeo del estudio.
 * Miniaturas: copias locales de las de Vimeo. El banner es una copia del video de Bunny.
 * Hay permiso para mostrar las marcas (Herragro, Fortnite).
 *
 * ⚠ PROVISIONAL: las etiquetas y descripciones son un borrador escrito a partir de los
 * títulos de los videos. Las debe revisar/corregir el cliente.
 */
type T = { es: string; en: string };
const v = (id: string, seconds: number, title: T, tag: T, text: T, vertical = false) => ({ id, seconds, title, tag, text, vertical });

const videos = [
  v("1055326939", 38, { es: "Videojuego Herragro", en: "Herragro videogame" }, { es: "Juego de marca", en: "Branded game" }, {
    es: "Videojuego desarrollado para Herragro: la marca y sus herramientas se vuelven parte del juego para conectar con su público de una forma que un anuncio no logra.",
    en: "A video game made for Herragro: the brand and its tools become part of the gameplay, connecting with its audience in a way an ad can't.",
  }),
  v("1055328748", 23, { es: "AKAYU (Fortnite)", en: "AKAYU (Fortnite)" }, { es: "Fortnite", en: "Fortnite" }, {
    es: "AKAYU, una experiencia creada dentro de Fortnite: un mapa jugable para llegar a los jugadores en el lugar donde ya pasan su tiempo.",
    en: "AKAYU, an experience built inside Fortnite: a playable map that reaches players where they already spend their time.",
  }),
  v("949710062", 58, { es: "MIESFUT · portero virtual", en: "MIESFUT · virtual goalkeeper" }, { es: "Activación", en: "Live activation" }, {
    es: "Portero virtual: el jugador se para frente al arco y ataja penales. Un juego de fútbol interactivo pensado para activaciones de marca en eventos.",
    en: "Virtual goalkeeper: players step in front of the goal and save penalties. An interactive football game designed for brand activations at events.",
  }, true),
  v("912306196", 70, { es: "MIESFRUIT", en: "MIESFRUIT" }, { es: "Juego VR", en: "VR game" }, {
    es: "Juego de realidad virtual de MIES Group: fácil de aprender y divertido de jugar, ideal para ferias, eventos y salas de experiencia.",
    en: "A MIES Group virtual reality game: easy to pick up and fun to play, ideal for trade shows, events and experience rooms.",
  }),
  v("1055278532", 27, { es: "INFERIA", en: "INFERIA" }, { es: "Videojuego", en: "Video game" }, {
    es: "INFERIA, videojuego propio de MIES Group, con mundo, personajes y ambientación creados por el estudio.",
    en: "INFERIA, MIES Group's own video game, with a world, characters and atmosphere created by the studio.",
  }),
];

export const getGameVideos = (lang: Locale): CatalogVideo[] =>
  videos.map((x) => ({
    id: x.id,
    seconds: x.seconds,
    vertical: x.vertical,
    title: x.title[lang],
    tag: x.tag[lang],
    text: x.text[lang],
    poster: img(`/media/games/${x.id}.jpg`, x.title[lang], 1280, 720),
  }));
