import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GameEmbed } from "@/components/GameEmbed";
import { games, getGameIn } from "@/content/games";
import { getGameVideos as getGameVideoReels } from "@/content/game-videos";
import { getVrVideos } from "@/content/vr-videos";
import { VideoCatalog } from "@/components/VideoCatalog";
import { WhatsappIcon } from "@/components/icons";
import { whatsappHref } from "@/content/site";
import { getServiceIn } from "@/content/services";
import { t } from "@/content/ui";
import { route, type Locale } from "@/lib/i18n";
import { pageMeta } from "./meta";

export const vrGamesMeta = (lang: Locale) => pageMeta(lang, "vrGames", { title: t(lang).nav.vrGames, description: t(lang).vrGames.description });

/**
 * VR/Games = "Metaverse / VR" + "Video Juegos" de la página anterior:
 * cabecera → 1) experiencias VR (carrusel), 2) juegos (carrusel) + invitación por WhatsApp.
 * El juego jugable (GameEmbed, /vr-games/<slug>) queda oculto hasta tener el del cliente.
 */
export function VrGamesView({ lang }: { lang: Locale }) {
  const ui = t(lang);
  const service = getServiceIn("vr-games", lang);
  const vrVideos = getVrVideos(lang);
  const gameVideos = getGameVideoReels(lang);

  return (
    <div lang={lang}>
      {/* sin cabecera visible: la página entra directo a las secciones; el h1 queda para lectores de pantalla y buscadores */}
      <h1 className="sr-only">{ui.nav.vrGames}</h1>

      {/* 1. Realidad virtual: carrusel infinito de borde a borde */}
      <section id="vr" aria-labelledby="h-vr" className="scroll-mt-6 pt-8 md:pt-12">
        <VideoCatalog
          videos={vrVideos}
          heading={
            <>
              <h2 id="h-vr" className="display text-3xl md:text-5xl">{ui.vrGames.vr}</h2>
              <p className="mt-3 max-w-xl text-ink-soft">{service?.body[0]}</p>
            </>
          }
        />
      </section>

      {/* 2. Juegos: carrusel en sentido contrario + invitación a proponer un juego */}
      <section id="juegos" aria-labelledby="h-juegos" className="mt-24 scroll-mt-6 md:mt-32">
        <VideoCatalog
          videos={gameVideos}
          direction={-1}
          heading={
            <>
              <h2 id="h-juegos" className="display text-3xl md:text-5xl">{ui.vrGames.games}</h2>
              <p className="mt-3 max-w-xl text-ink-soft">{service?.body[1]}</p>
            </>
          }
        />
        <div className="shell mt-16">
          <a
            href={whatsappHref(ui.vrGames.catalog.ideaMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col gap-6 rounded-xl bg-ink p-6 text-paper md:flex-row md:items-center md:justify-between md:p-10"
          >
            <span className="flex items-start gap-5">
              <WhatsappIcon className="mt-1 size-7 shrink-0" />
              <span>
                <span className="display block text-2xl leading-tight md:text-4xl">{ui.vrGames.catalog.ideaTitle}</span>
                <span className="mt-2 block max-w-xl text-paper/70">{ui.vrGames.catalog.ideaText}</span>
              </span>
            </span>
            <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-paper px-5 py-3 text-sm font-medium text-ink">
              {ui.vrGames.catalog.ideaCta} <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </a>
        </div>
      </section>
    </div>
  );
}

export const gameParams = () => games.map((g) => ({ slug: g.slug }));

export function gameMeta(slug: string, lang: Locale): Metadata {
  const g = getGameIn(slug, lang);
  if (!g) return {};
  return pageMeta(lang, "vrGames", { rest: `/${g.slug}`, title: g.title, description: g.summary, images: [{ url: g.cover.src, alt: g.cover.alt }] });
}

/** Página del juego: el juego embebido (se carga al pulsar "Jugar"). */
export function GameView({ slug, lang }: { slug: string; lang: Locale }) {
  const ui = t(lang);
  const game = getGameIn(slug, lang);
  if (!game) notFound();

  return (
    <div lang={lang} className="shell pt-6">
      <nav aria-label={ui.common.breadcrumb} className="eyebrow">
        <Link href={route(lang, "home")} className="hover:text-ink">{ui.nav.home}</Link> /{" "}
        <Link href={`${route(lang, "vrGames")}/#juegos`} className="hover:text-ink">{ui.nav.vrGames}</Link> / <span className="text-ink">{game.title}</span>
      </nav>
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h1 className="display text-3xl md:text-4xl">{game.title}</h1>
        <p className="max-w-md text-ink-soft md:pb-3">{game.summary}</p>
      </div>
      <div className="mt-10">
        <GameEmbed game={game} />
      </div>
    </div>
  );
}
