"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { archive } from "@/lib/archivo";
import { SCENE_OBJECTS, createArchiveScene, type ArchiveScene, type StageId } from "./archive/archiveScene";
import styles from "./liveArchive.module.css";

const count = archive.length;
const stageNames: Record<StageId, string> = {
  s01: "Archivo latente",
  s02: "Apertura",
  s03: "Travesía",
  s04: "Encuentro",
  s05: "Revelación",
  s06: "Continuidad",
};

/* Paper thickness: four thin faces between front and back (MAT05). */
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

/* H02.3 · El archivo vivo — el scroll decide, la escena completa cada decisión. */
export default function LiveArchive() {
  const [selected, setSelected] = useState(0);
  const [stage, setStage] = useState<StageId>("s01");
  const [mode, setMode] = useState<"motion" | "static">("motion");
  const [review, setReview] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const fichaRef = useRef<HTMLElement>(null);
  const fichaTitleRef = useRef<HTMLHeadingElement>(null);
  const sceneRef = useRef<ArchiveScene | null>(null);
  const entry = archive[selected];

  useEffect(() => {
    const section = sectionRef.current!;
    const stageEl = stageRef.current!;
    const world = worldRef.current!;
    const ficha = fichaRef.current!;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scene: ArchiveScene | null = null;
    let raf = 0;
    let timer = 0;
    let lastW = 0;
    let lastH = 0;

    const start = () => {
      const reduced = media.matches;
      setMode(reduced ? "static" : "motion");
      scene?.destroy();
      const current = createArchiveScene({
        section,
        stage: stageEl,
        world,
        ficha,
        reduced,
        onStage: setStage,
        onSwap: setSelected,
      });
      scene = current;
      sceneRef.current = current;
      // the layout switch (static <-> sticky) must reach the DOM before measuring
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
        if (scene && !scene.busy) scene.build();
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

  const focusRecord = useCallback(() => {
    requestAnimationFrame(() => fichaTitleRef.current?.focus({ preventScroll: true }));
  }, []);

  const select = useCallback(
    (index: number, focus = false) => {
      const scene = sceneRef.current;
      const album = (index + count) % count;
      if (!scene) return;
      if (scene.stageNow === "s06" || mode === "static") scene.recompose(album);
      else scene.jumpToEnd(album);
      if (focus) focusRecord();
    },
    [focusRecord, mode],
  );

  function skip() {
    sceneRef.current?.jumpToEnd(selected);
    focusRecord();
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (stage !== "s06") return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      select(selected + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      select(selected - 1);
    }
  }

  return (
    <section
      id="historia"
      ref={sectionRef}
      className={styles.archive}
      data-stage={stage}
      data-mode={mode}
      aria-labelledby="archive-title"
      onKeyDown={onKeyDown}
    >
      <div className={styles.stage} ref={stageRef}>
        <canvas className={styles.membrane} data-membrane="" aria-hidden="true" />
        <div className={styles.spot} aria-hidden="true" />

        <div className={styles.viewport} role="group" aria-label="Exposición de discos del archivo">
          <div className={styles.world} ref={worldRef}>
            {/* the room: a floor fading into the MAT08 membrane, a light pool, an enamel ledge, cast shadows */}
            <div className={styles.floorPlane} data-floor="" aria-hidden="true" />
            <div className={styles.pool} data-pool="" aria-hidden="true" />
            {SCENE_OBJECTS.map((o) => (
              <div key={`sh-${o.id}`} className={styles.castShadow} data-shadow={o.id} aria-hidden="true" />
            ))}
            <div className={styles.ledge} data-ledge="" aria-hidden="true">
              <span className={styles.ledgeTop} />
              <span className={styles.ledgeFront}>
                <span className={styles.ledgeGlint} />
              </span>
            </div>
            {SCENE_OBJECTS.map((o) => {
              if (o.kind === "cover") {
                const album = archive[o.album!];
                const size = album.year === "2000" ? 640 : 1200;
                return (
                  <button
                    key={o.id}
                    type="button"
                    data-obj={o.id}
                    className={`${styles.obj} ${styles.cover}`}
                    tabIndex={-1}
                    aria-label={`Ver ${album.year}: ${album.title}`}
                    aria-pressed={selected === o.album}
                    onClick={() => select(o.album!)}
                  >
                    <span className={styles.front}>
                      <Image
                        src={album.image}
                        alt=""
                        width={size}
                        height={size}
                        unoptimized
                        draggable={false}
                        loading="eager"
                        className={styles.art}
                      />
                      <span className={styles.shade} />
                      <span className={`${styles.sheen} ${styles.satin}`} />
                      <span className={styles.echo} data-echo="" />
                    </span>
                    <span className={styles.back}>
                      <span className={styles.fiber} data-fiber="" />
                      <span className={styles.shade} />
                    </span>
                    <Edges />
                    {/* MAT07: a real pane, standing off the sleeve; only the found record wears it */}
                    <span className={styles.glass} aria-hidden="true">
                      <span className={styles.glassFace} />
                      <span className={`${styles.gEdge} ${styles.gT}`} />
                      <span className={`${styles.gEdge} ${styles.gB}`} />
                      <span className={`${styles.gEdge} ${styles.gL}`} />
                      <span className={`${styles.gEdge} ${styles.gR}`} />
                    </span>
                  </button>
                );
              }
              if (o.kind === "sleeve") {
                return (
                  <div key={o.id} data-obj={o.id} className={`${styles.obj} ${styles.sleeve}`} aria-hidden="true">
                    <span className={styles.paper}>
                      <span className={styles.fiber} data-fiber="" />
                      <span className={styles.shade} />
                    </span>
                    <span className={styles.back}>
                      <span className={styles.fiber} data-fiber="" />
                      <span className={styles.shade} />
                    </span>
                    <Edges />
                  </div>
                );
              }
              return (
                <div key={o.id} data-obj={o.id} className={`${styles.obj} ${styles.disc}`} aria-hidden="true">
                  <span className={styles.vinylBack} />
                  <span className={styles.vinyl}>
                    <span className={`${styles.sheen} ${styles.groove}`} />
                    <span className={styles.shade} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className={styles.beam} data-beam="" aria-hidden="true" />
        <div className={styles.veil} aria-hidden="true" />
        <div className={styles.scrimTop} data-scrim="" aria-hidden="true" />
        <div className={styles.scrimBottom} data-scrim="" aria-hidden="true" />
        <div className={styles.cut} data-cut="" aria-hidden="true" />

        <div className={styles.heading}>
          <p className={styles.kicker}>El archivo vivo</p>
          <h2 id="archive-title">La memoria que suena.</h2>
          <p className={styles.intro} data-intro="">
            Cuatro discos. Una historia que sigue sonando.
          </p>
        </div>

        <article className={styles.ficha} ref={fichaRef} aria-labelledby="ficha-title">
          <div aria-live="polite" aria-atomic="true">
            <p className={styles.meta}>Ficha del disco</p>
            <span className={styles.recordYear}>{entry.year}</span>
            <h3 id="ficha-title" ref={fichaTitleRef} tabIndex={-1}>
              {entry.title}
            </h3>
            <dl>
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
            <p className={styles.source}>Portada original del archivo</p>
          </div>
          <div className={styles.stepper} role="group" aria-label="Recorrer el archivo">
            <button type="button" aria-label="Disco anterior" onClick={() => select(selected - 1)}>
              ←
            </button>
            <button type="button" aria-label="Disco siguiente" onClick={() => select(selected + 1)}>
              →
            </button>
          </div>
        </article>

        <div className={styles.dock}>
          <div className={styles.index} role="group" aria-label="Índice del archivo por año">
            {archive.map((album, index) => (
              <button
                key={album.year}
                type="button"
                aria-label={`${album.year}: ${album.title}`}
                aria-pressed={selected === index}
                onClick={() => select(index, true)}
              >
                {album.year}
              </button>
            ))}
          </div>
          <div className={styles.cues}>
            <p className={styles.scrollHint} data-early="" aria-hidden="true">
              Desplázate para descubrir <span>↓</span>
            </p>
            <p className={styles.orbitHint} data-late="">
              Elige otro disco: el archivo se recompone.
            </p>
            {mode === "motion" && (
              <button type="button" className={styles.skip} onClick={skip} hidden={stage === "s05" || stage === "s06"}>
                Saltar secuencia <span aria-hidden="true">↓</span>
              </button>
            )}
          </div>
        </div>
        <p className={styles.srOnly} aria-live="polite">
          {stage === "s06" ? `${entry.year}, ${entry.title}. Portada original.` : ""}
        </p>
        {review && (
          <span className={styles.stageTag} aria-hidden="true">
            {stage.toUpperCase()} · {stageNames[stage]}
          </span>
        )}
      </div>
    </section>
  );
}
