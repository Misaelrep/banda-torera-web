"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { archive } from "@/lib/archivo";
import { ALBUMS, AMBIENT_COUNT, COLUMNS, PANELS, createMemoryScene, type MemoryScene, type SceneState } from "./archive/memoryScene";
import styles from "./liveArchive.module.css";

const phaseNames: Record<SceneState["phase"], string> = {
  inicio: "Cámara de resonancia",
  r01: "R01 · Extracción",
  r02: "R02 · Orientación",
  r03: "R03 · Inscripción",
  r04: "R04 · Portada",
  r05: "R05 · Ficha",
  r06: "R06 · Relevo",
  final: "Archivo completo",
};

/* Paper thickness: four faces between front and back (MAT05). The right one is the open side. */
function Edges() {
  return (
    <>
      <span className={`${styles.edge} ${styles.eT}`} />
      <span className={`${styles.edge} ${styles.eB}`} />
      <span className={`${styles.edge} ${styles.eL}`} />
      <span className={`${styles.edge} ${styles.eR}`} />
    </>
  );
}

/* The engraving of a red disc: one ring of text cut into the smooth land between label and
   grooves, and the year on the label. Drawn twice: the lit wall of the cut (offset away from
   the light) and the cut's floor on top. aria-hidden: it is matter, not content. */
function Engraving({ id, year, tone }: { id: string; year: string; tone: "hi" | "lo" }) {
  const r = 206;
  return (
    <svg className={tone === "hi" ? styles.etchHi : styles.etchLo} viewBox="0 0 1000 1000" aria-hidden="true">
      <defs>
        <path id={`${id}-${tone}`} d={`M500,${500 + r} a${r},${r} 0 1,1 0.01,0`} />
      </defs>
      <text className={styles.etchRing} textLength={Math.round(2 * Math.PI * r * 0.86)} lengthAdjust="spacing">
        <textPath href={`#${id}-${tone}`} startOffset="2.5%">
          BANDA TORERA DEL VALLE
        </textPath>
      </text>
      <text className={styles.etchYear} x="500" y="612" textAnchor="middle">
        {year}
      </text>
      <circle className={styles.etchCircle} cx="500" cy="500" r="244" />
    </svg>
  );
}

/* H02.6 · Dirección cinematográfica — una película autónoma de 40 s: el scroll la inicia,
   el visitante puede pausar, elegir un año o irse cuando quiera. */
export default function LiveArchive() {
  const [state, setState] = useState<SceneState>({ phase: "inicio", album: 0, playing: false, ended: false, started: false, held: false });
  const [mode, setMode] = useState<"motion" | "static">("motion");
  const [review, setReview] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<MemoryScene | null>(null);
  const entry = archive[state.album];
  const showCard = state.phase === "r05" || state.held || mode === "static";

  useEffect(() => {
    const section = sectionRef.current!;
    const stageEl = stageRef.current!;
    const world = worldRef.current!;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scene: MemoryScene | null = null;
    let raf = 0;
    let timer = 0;
    let lastW = 0;
    let lastH = 0;

    const start = () => {
      const reduced = media.matches;
      setMode(reduced ? "static" : "motion");
      scene?.destroy();
      const current = createMemoryScene({ section, stage: stageEl, world, reduced, onState: setState });
      scene = current;
      sceneRef.current = current;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setReview(new URLSearchParams(window.location.search).has("revision"));
        current.build();
        lastW = window.innerWidth;
        lastH = window.innerHeight;
      });
    };
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        // ignore the mobile toolbar showing/hiding; rebuild on real layout changes
        if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 120) return;
        lastW = window.innerWidth;
        lastH = window.innerHeight;
        scene?.build();
      }, 160);
    };

    start();
    media.addEventListener("change", start);
    window.addEventListener("resize", onResize);
    return () => {
      media.removeEventListener("change", start);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      scene?.destroy();
      sceneRef.current = null;
    };
  }, []);

  const select = useCallback((index: number) => sceneRef.current?.select(index), []);

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      select(state.album + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      select(state.album - 1);
    }
  }

  const control = state.ended ? "Volver a recorrer" : state.playing ? "Pausar" : state.started ? "Reanudar" : "Reproducir";
  function onControl() {
    const scene = sceneRef.current;
    if (!scene) return;
    if (state.ended) scene.replay();
    else scene.toggle();
  }

  return (
    <section
      id="historia"
      ref={sectionRef}
      className={styles.archive}
      data-mode={mode}
      aria-labelledby="archive-title"
      onKeyDown={onKeyDown}
    >
      <div className={styles.stage} ref={stageRef}>
        {/* the resonance chamber: diffuser wall with a membrane band (screen space, parallax) */}
        <div className={styles.wall} data-wall="" aria-hidden="true">
          <canvas className={styles.wallCanvas} data-wall-canvas="" />
        </div>
        {/* the chamber in planes (2.5D): membrane panels, then graphite columns, nearer */}
        <div className={styles.planes} aria-hidden="true">
          <span className={styles.floorGlow} data-floor-glow="" />
          {PANELS.map((p) => (
            <div key={`panel-${p.x}`} className={styles.panel} data-panel="" />
          ))}
          {COLUMNS.map((c) => (
            <div key={`col-${c.x}`} className={styles.column} data-column="" />
          ))}
          {/* the finale's thread: one trajectory on the floor, 1998 → 2001 → the present */}
          {Array.from({ length: ALBUMS }, (_, i) => (
            <span key={`thread-${i}`} className={`${styles.thread} ${i === ALBUMS - 1 ? styles.threadOn : ""}`} data-thread="" />
          ))}
          {Array.from({ length: ALBUMS }, (_, i) => (
            <span key={`node-${i}`} className={styles.node} data-node="" />
          ))}
        </div>
        <div className={styles.viewport} aria-hidden="true">
          <div className={styles.world} ref={worldRef}>
            {archive.map((a, k) => (
              <div key={`pool-${a.year}`} className={styles.pool} data-pool={k} />
            ))}
            {archive.map((a, k) => (
              <div key={`sh-${a.year}`} className={styles.shadowGroup}>
                <div className={styles.castShadow} data-shadow={`j${k}`} />
                <div className={`${styles.castShadow} ${styles.discShadow}`} data-shadow={`d${k}`} />
              </div>
            ))}
            {Array.from({ length: AMBIENT_COUNT }, (_, i) => (
              <div key={`amb-${i}`} className={`${styles.amb} ${i % 2 ? styles.ambBlack : styles.ambSleeve}`} data-ambient={i}>
                <span className={styles.ambFace}>
                  <span className={styles.shade} />
                </span>
              </div>
            ))}

            {archive.slice(0, ALBUMS).map((album, k) => {
              const size = album.year === "2000" ? 640 : 1200;
              return (
                <div key={album.year} className={styles.pair}>
                  {/* the red disc: B side, thickness, A side in two lacquers, glint, engraving */}
                  <div className={styles.disc} data-disc={k}>
                    <span className={styles.dBack} data-dback="">
                      <span className={styles.dLit} data-dlit="" />
                      <span className={styles.mouthB} />
                      <span className={styles.shade} />
                    </span>
                    <span className={`${styles.dSlice} ${styles.dS1}`} />
                    <span className={styles.dCore} />
                    <span className={`${styles.dSlice} ${styles.dS2}`} />
                    <span className={styles.dFront} data-dbase="">
                      <span className={styles.dLit} data-dlit="" />
                      <span className={styles.glint} data-dglint="" />
                      <span className={styles.sheenD} />
                      <span className={styles.spinner}>
                        <Engraving id={`etch-${album.year}`} year={album.year} tone="hi" />
                        <Engraving id={`etch-${album.year}`} year={album.year} tone="lo" />
                      </span>
                      <span className={styles.rake} />
                      <span className={styles.coverShadow} />
                      <span className={styles.mouth} />
                      <span className={styles.shade} />
                    </span>
                  </div>
                  {/* the sleeve: archive paper on the back, the original cover on the front */}
                  <div className={styles.jacket} data-jacket={k} onClick={() => select(k)}>
                    <span className={styles.front}>
                      <Image src={album.image} alt="" width={size} height={size} unoptimized draggable={false} loading="eager" className={styles.art} />
                      <span className={styles.shade} />
                    </span>
                    <span className={styles.back}>
                      <span className={styles.fiber} data-fiber="" />
                      <span className={styles.print}>
                        <span>Archivo Torera</span>
                        <span>{album.year}</span>
                        <span>{album.catalog ? `Nº ${album.catalog}` : album.label}</span>
                      </span>
                      <span className={styles.shade} />
                    </span>
                    <Edges />
                    <span className={styles.glass}>
                      <span className={styles.glassFace} />
                      <span className={`${styles.pin} ${styles.pinA}`} />
                      <span className={`${styles.pin} ${styles.pinB}`} />
                      <span className={`${styles.gEdge} ${styles.gT}`} />
                      <span className={`${styles.gEdge} ${styles.gB}`} />
                      <span className={`${styles.gEdge} ${styles.gL}`} />
                      <span className={`${styles.gEdge} ${styles.gR}`} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {/* the light field: one soft spot projected from the scene, penumbra around it */}
        <div className={styles.field} data-field="" aria-hidden="true" />
        <div className={styles.exposure} aria-hidden="true" />
        <div className={styles.scrimTop} aria-hidden="true" />
        <div className={styles.scrimBottom} aria-hidden="true" />
        <div className={styles.cut} data-cut="" aria-hidden="true" />

        <div className={styles.heading} data-head="">
          <p className={styles.kicker}>El archivo vivo · 1998 — 2001</p>
          <h2 id="archive-title">La memoria que suena.</h2>
          <p className={styles.intro}>Cuatro discos, en orden. La historia vuelve a girar.</p>
          <p className={styles.coda}>Cuatro discos, una misma historia. Sigue sonando hoy.</p>
        </div>

        <article className={styles.ficha} data-ficha="" data-side={state.album % 2 ? "r" : "l"} aria-labelledby="ficha-title" aria-hidden={!showCard}>
          <p className={`${styles.meta} ${styles.l2}`}>
            <span>{String(state.album + 1).padStart(2, "0")} / 04</span> Archivo Torera
          </p>
          <span className={styles.recordYear}>{entry.year}</span>
          <h3 id="ficha-title">{entry.title}</h3>
          <dl className={styles.l2}>
            <div>
              <dt>Sello</dt>
              <dd>{entry.label}</dd>
            </div>
            {entry.catalog && (
              <div>
                <dt>Catálogo</dt>
                <dd>{entry.catalog}</dd>
              </div>
            )}
          </dl>
          <p className={`${styles.source} ${styles.l2}`}>Portada original del archivo. El disco rojo es una pieza escultórica de Torera, no una edición histórica.</p>
        </article>

        <div className={styles.dock}>
          <div className={styles.index} data-index="" role="group" aria-label="Elegir un año del archivo">
            {archive.map((album, index) => (
              <button
                key={album.year}
                type="button"
                aria-label={`${album.year}: ${album.title}`}
                aria-current={state.album === index && state.started ? "true" : undefined}
                data-done={state.started && (index < state.album || state.ended) ? "1" : undefined}
                onClick={() => select(index)}
              >
                {album.year}
              </button>
            ))}
          </div>
          <div className={styles.cues}>
            {mode === "motion" && (
              <>
                <p className={styles.status} aria-hidden="true">
                  {state.ended
                    ? "Archivo completo. Elige un año para volver a verlo."
                    : !state.started
                      ? "Comienza al llegar."
                      : state.playing
                        ? state.phase === "r05"
                          ? "Pausa para ver sello y catálogo."
                          : ""
                        : "En pausa."}
                </p>
                <button type="button" className={styles.control} onClick={onControl} data-state={state.ended ? "end" : state.playing ? "play" : "pause"}>
                  <span className={styles.controlIcon} aria-hidden="true" />
                  {control}
                </button>
              </>
            )}
          </div>
        </div>
        <p className={styles.srOnly} aria-live="polite">
          {showCard ? `${entry.year}, ${entry.title}. ${entry.label}.` : ""}
        </p>
        {review && (
          <span className={styles.stageTag} aria-hidden="true">
            {state.phase === "inicio" || state.phase === "final" ? "" : `${archive[state.album].year} · `}
            {phaseNames[state.phase]}
          </span>
        )}
      </div>
    </section>
  );
}
