"use client";

import Image from "next/image";
import { AnimatePresence, motion, useAnimationFrame, useMotionValue } from "motion/react";
import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { CatalogVideo } from "@/content/cgi";
import { t } from "@/content/ui";
import { cn } from "@/lib/cn";
import { useFocusTrap } from "@/lib/useFocusTrap";
import { useLang } from "@/lib/useLang";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const pad = (n: number) => String(n).padStart(2, "0");

const useIsClient = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** velocidad de avance automático (px/s) y freno del impulso al soltar (1/s) */
const SPEED = 36;
const FRICTION = 4;
/** copias de la serie: con 3 siempre hay tarjetas a ambos lados de la pantalla */
const COPIES = 3;

/**
 * Catálogo de videos (VR/Juegos) como carrusel infinito (ref. Framer "Endless Carousel Pro"):
 * - Avanza solo, despacio y sin fin; se frena al pasar el mouse o al enfocar una tarjeta.
 * - Se arrastra con el mouse o el dedo (con impulso al soltar); en móvil el gesto vertical
 *   sigue bajando la página. También responde a la rueda horizontal / trackpad.
 * - Flechas ← → para moverse de a una tarjeta (teclado y quien no arrastra).
 * - Bordes difuminados: el contenido se desvanece al entrar y salir.
 * - Clic en una tarjeta (sin arrastrar) → ficha con el video y la descripción completa.
 * - Con "reducir movimiento" no avanza solo.
 * La serie se repite COPIES veces; solo la primera es accesible (las demás son inert).
 */
export function VideoCatalog({ videos, direction = 1, heading }: { videos: CatalogVideo[]; direction?: 1 | -1; heading?: React.ReactNode }) {
  const ui = t(useLang()).vrGames.catalog;
  const [open, setOpen] = useState<number | null>(null);
  const isClient = useIsClient();

  const x = useMotionValue(0);
  const setRef = useRef<HTMLDivElement>(null);
  const setW = useRef(0);
  const vel = useRef(0); // impulso extra (px/s) que se va frenando
  const speed = useRef(0); // velocidad automática actual (sube y baja suave)
  const paused = useRef(false);
  const drag = useRef<{ id: number; startX: number; lastX: number; lastT: number; moved: boolean } | null>(null);

  useEffect(() => {
    const el = setRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => (setW.current = el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    const w = setW.current;
    if (!w) return;
    const dt = Math.min(delta, 64) / 1000;
    const target = paused.current || open !== null || reducedMotion() ? 0 : SPEED * direction;
    speed.current += (target - speed.current) * Math.min(1, dt * 3);
    if (!drag.current) {
      vel.current *= Math.exp(-FRICTION * dt);
      if (Math.abs(vel.current) < 1) vel.current = 0;
    }
    let next = x.get() - (drag.current ? 0 : (speed.current + vel.current) * dt);
    // mantener x en [-w, 0): la serie siguiente ocupa el lugar exacto de la anterior
    next = ((next % w) - w) % w;
    x.set(next);
  });

  const step = (dir: 1 | -1) => {
    const card = setRef.current?.firstElementChild as HTMLElement | null;
    if (!card) return;
    // impulso que, con el freno exponencial, recorre justo una tarjeta (+ el espacio)
    vel.current += dir * (card.offsetWidth + 16) * FRICTION;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, startX: e.clientX, lastX: e.clientX, lastT: e.timeStamp, moved: false };
    vel.current = 0;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.abs(e.clientX - d.startX) > 6) {
      d.moved = true;
      // capturar solo al arrastrar: un clic simple sigue llegando a la tarjeta
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    const dx = e.clientX - d.lastX;
    const dt = Math.max(1, e.timeStamp - d.lastT) / 1000;
    x.set(x.get() + dx);
    vel.current = (-dx / dt) * 0.8 + vel.current * 0.2;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
  };
  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.moved) {
      // el clic que sigue a un arrastre no abre la ficha
      const block = (ev: Event) => ev.stopPropagation();
      window.addEventListener("click", block, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", block, { capture: true }), 0);
    }
  };

  const close = useCallback(() => setOpen(null), []);
  const go = useCallback((s: number) => setOpen((o) => (o === null ? o : (o + s + videos.length) % videos.length)), [videos.length]);

  return (
    <div className="relative">
      {/* fila superior: título de la sección a la izquierda; cantidad y flechas a la derecha */}
      <div className="shell mb-8 flex flex-col gap-5 md:mb-10 md:flex-row md:items-end md:justify-between md:gap-10">
        <div>{heading}</div>
        <div className="flex shrink-0 items-center gap-4 self-end md:self-auto">
          <p className="hidden text-sm text-ink-soft md:block">
            {pad(videos.length)} {ui.pieces}
          </p>
          <div className="flex gap-2">
            <RoundButton label={ui.prev} onClick={() => step(-1)}>
              <ArrowLeft className="size-4" />
            </RoundButton>
            <RoundButton label={ui.next} onClick={() => step(1)}>
              <ArrowRight className="size-4" />
            </RoundButton>
          </div>
        </div>
      </div>
      <div
        className="relative cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing"
        onPointerEnter={(e) => e.pointerType === "mouse" && (paused.current = true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && (paused.current = false)}
        onFocus={() => (paused.current = true)}
        onBlur={() => (paused.current = false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && (vel.current += e.deltaX * 6)}
        onDragStart={(e) => e.preventDefault()}
      >
        <motion.div style={{ x }} className="flex w-max">
          {Array.from({ length: COPIES }, (_, c) => (
            <div key={c} ref={c === 0 ? setRef : undefined} inert={c > 0} aria-hidden={c > 0 || undefined} className="flex gap-4 pr-4">
              {videos.map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-haspopup="dialog"
                  aria-label={`${v.title} · ${v.tag}. ${ui.open}`}
                  className="group relative aspect-[4/3] w-[84vw] shrink-0 overflow-hidden rounded-xl bg-ink-soft text-left text-paper sm:w-[60vw] lg:w-[40vw] lg:max-w-[640px]"
                >
                  <Image
                    src={v.poster.src}
                    alt=""
                    fill
                    quality={60}
                    draggable={false}
                    sizes="(min-width: 1024px) 40vw, (min-width: 640px) 60vw, 84vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(.39,.14,.26,1)] group-hover:scale-105"
                  />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 via-45% to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-ink/55 px-3 py-1 text-xs backdrop-blur">{v.tag}</span>
                  <span className="absolute right-3 top-3 rounded-full bg-ink/55 px-2.5 py-1 text-xs tabular-nums backdrop-blur">{fmt(v.seconds)}</span>
                  <span className="absolute inset-x-0 bottom-0 p-5">
                    <span className="block text-xs tabular-nums text-paper/60">{pad(i + 1)}</span>
                    <span className="mt-1 block text-xl font-medium leading-tight md:text-2xl">{v.title}</span>
                    <span className="mt-3 inline-flex items-center gap-2 border-b border-paper/50 pb-0.5 text-sm opacity-80 transition-opacity group-hover:opacity-100">
                      {ui.open} <span aria-hidden>+</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ))}
        </motion.div>

        {/* bordes: difuminado + desvanecido hacia el fondo de la página */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[8vw] bg-gradient-to-r from-paper to-transparent backdrop-blur-[3px] [mask-image:linear-gradient(to_right,black,transparent)]" />
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-[8vw] bg-gradient-to-l from-paper to-transparent backdrop-blur-[3px] [mask-image:linear-gradient(to_left,black,transparent)]" />
      </div>

      {isClient &&
        createPortal(
          <AnimatePresence>
            {open !== null && <CatalogPanel video={videos[open]} index={open} total={videos.length} onClose={close} onStep={go} />}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

function RoundButton({ label, onClick, children, className }: { label: string; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("grid size-11 place-items-center rounded-full ring-1 ring-line-strong transition-colors hover:bg-ink hover:text-paper hover:ring-ink", className)}
    >
      {children}
      <span className="sr-only">{label}</span>
    </button>
  );
}

/** Ficha de una pieza: video (al pulsar "Ver video"), etiqueta, descripción y Anterior/Siguiente. */
function CatalogPanel({ video, index, total, onClose, onStep }: { video: CatalogVideo; index: number; total: number; onClose: () => void; onStep: (step: number) => void }) {
  const lang = useLang();
  const ui = t(lang).vrGames.catalog;
  const close = t(lang).common.close;
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
    };
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, onStep]);

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center p-3 md:p-10" role="dialog" aria-modal="true" aria-labelledby="catalog-panel-title">
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-ink/80 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
      />
      <motion.div
        ref={panel}
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.35, ease: [0.39, 0.14, 0.26, 1] }}
        className="relative max-h-full w-full max-w-5xl overflow-y-auto overscroll-contain rounded-xl bg-paper text-ink"
      >
        {/* la pieza cambia con Anterior/Siguiente: key reinicia el reproductor */}
        <Media key={video.id} video={video} watchLabel={ui.watch} />
        <div className="grid gap-6 p-5 md:grid-cols-[1fr_auto] md:items-end md:gap-10 md:p-8">
          <div>
            <p className="flex flex-wrap items-center gap-3 text-sm text-ink-soft">
              <span className="rounded-full border border-line-strong px-3 py-0.5 text-ink">{video.tag}</span>
              <span className="tabular-nums">
                {pad(index + 1)} {ui.of} {pad(total)} · {fmt(video.seconds)}
              </span>
            </p>
            <h3 id="catalog-panel-title" className="mt-3 text-2xl font-medium leading-tight md:text-4xl">
              {video.title}
            </h3>
            <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft md:text-lg">{video.text}</p>
          </div>
          {total > 1 && (
            <div className="flex gap-2">
              <RoundButton label={ui.prev} onClick={() => onStep(-1)}>
                <ArrowLeft className="size-4" />
              </RoundButton>
              <RoundButton label={ui.next} onClick={() => onStep(1)}>
                <ArrowRight className="size-4" />
              </RoundButton>
            </div>
          )}
        </div>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-10 items-center gap-2 rounded-full bg-paper px-4 text-sm font-medium text-ink shadow"
        >
          {close} <X className="size-4" />
        </button>
      </motion.div>
    </div>
  );
}

/** Póster con botón "Ver video"; al pulsarlo carga Vimeo con sonido. Los verticales van en una caja 9:16 centrada. */
function Media({ video, watchLabel }: { video: CatalogVideo; watchLabel: string }) {
  const [playing, setPlaying] = useState(false);
  const box = video.vertical ? "absolute inset-y-0 left-1/2 aspect-[9/16] -translate-x-1/2" : "absolute inset-0";

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-ink">
      {video.vertical && <Image src={video.poster.src} alt="" fill sizes="(min-width: 1024px) 1024px, 100vw" className="scale-110 object-cover opacity-50 blur-2xl" />}
      <div className={`${box} overflow-hidden`}>
        {playing ? (
          <iframe
            src={`https://player.vimeo.com/video/${video.id}?autoplay=1&dnt=1&title=0&byline=0&portrait=0&color=ffffff`}
            title={video.title}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        ) : (
          <Image src={video.poster.src} alt={video.poster.alt} fill sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
        )}
      </div>
      {!playing && (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 grid place-items-center bg-ink/20 text-paper">
          <span className="flex items-center gap-3 rounded-full bg-paper py-2 pl-2 pr-5 text-sm font-medium text-ink shadow-lg transition-transform group-hover:scale-105">
            <span className="grid size-9 place-items-center rounded-full bg-ink text-paper">
              <Play className="ml-0.5 size-4" fill="currentColor" />
            </span>
            {watchLabel}
          </span>
        </button>
      )}
    </div>
  );
}
