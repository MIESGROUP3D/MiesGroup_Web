import type { Locale } from "@/lib/i18n";
import type { CatalogVideo } from "./cgi";
import { img } from "./media";

/**
 * Experiencias de realidad virtual (catálogo de la página VR/Juegos), tomadas de la
 * página anterior (miesgroup3d.com/metaverse-vr): videos de Vimeo del estudio.
 * Miniaturas: copias locales de las de Vimeo. El banner es una copia del video de Bunny.
 *
 * ⚠ PROVISIONAL: las etiquetas y descripciones son un borrador escrito a partir de los
 * títulos de los videos. Las debe revisar/corregir el cliente.
 */
type T = { es: string; en: string };
const v = (id: string, seconds: number, title: T, tag: T, text: T) => ({ id, seconds, title, tag, text });

const health = { es: "Salud", en: "Healthcare" };
const realEstate = { es: "Inmobiliario", en: "Real estate" };

const videos = [
  v("912311778", 86, { es: "Experiencia VR · casa", en: "VR house experience" }, realEstate, {
    es: "Recorrido en realidad virtual por una casa: el comprador camina cada espacio y entiende proporciones, alturas y vistas como si ya estuviera construida.",
    en: "A virtual reality walkthrough of a house: buyers walk every room and grasp proportions, ceiling heights and views as if it were already built.",
  }),
  v("912295269", 86, { es: "Experiencia VR · hogar", en: "VR home experience" }, realEstate, {
    es: "Experiencia de hogar para salas de ventas: con un visor, el cliente explora la vivienda a escala real y decide con más confianza.",
    en: "A home experience for sales galleries: with a headset, clients explore the home at real scale and decide with more confidence.",
  }),
  v("912309276", 86, { es: "Experiencia VR · diseño interior", en: "VR interior design experience" }, { es: "Interiorismo", en: "Interior design" }, {
    es: "Un interior recorrible a escala 1:1: materiales, iluminación y mobiliario se evalúan desde adentro, antes de comprar o construir.",
    en: "A walkable interior at 1:1 scale: materials, lighting and furniture are judged from the inside, before buying or building.",
  }),
  v("913771948", 86, { es: "Experiencia VR · medicina", en: "VR medical experience" }, health, {
    es: "Un entorno médico en realidad virtual para practicar procedimientos sin riesgo y repetirlos cuantas veces haga falta.",
    en: "A virtual reality medical environment to practice procedures risk-free and repeat them as many times as needed.",
  }),
  v("849140898", 91, { es: "El mundo de Anaestesia", en: "The world of Anaestesia" }, health, {
    es: "Un mundo virtual propio creado para Anaestesia, que convierte su tema en una experiencia inmersiva y fácil de recordar.",
    en: "A virtual world built for Anaestesia that turns its subject into an immersive, memorable experience.",
  }),
  v("912301583", 86, { es: "Experiencia VR · agroindustria", en: "VR agroindustry experience" }, { es: "Industria", en: "Industry" }, {
    es: "Instalaciones y procesos agroindustriales en realidad virtual: se muestran sin desplazarse, en ferias, capacitaciones o reuniones comerciales.",
    en: "Agro-industrial facilities and processes in virtual reality, shown without travel at trade shows, trainings or sales meetings.",
  }),
];

export const getVrVideos = (lang: Locale): CatalogVideo[] =>
  videos.map((x) => ({
    id: x.id,
    seconds: x.seconds,
    title: x.title[lang],
    tag: x.tag[lang],
    text: x.text[lang],
    poster: img(`/media/vr/${x.id}.jpg`, x.title[lang], 1280, 720),
  }));
