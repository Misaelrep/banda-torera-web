"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { archive } from "@/lib/archivo";
import styles from "./liveArchive.module.css";

const count = archive.length;

export default function LiveArchive() {
  const [selected, setSelected] = useState<number | null>(null);
  const archiveHeading = useRef<HTMLHeadingElement>(null);
  const entry = selected === null ? null : archive[selected];
  const anchor = selected ?? 0;

  function select(index: number) {
    setSelected((index + count) % count);
  }

  function returnToArchive() {
    if (selected === null) return;
    setSelected(null);
    // Explicit return: restore the overview and its visible keyboard entry point.
    // Native focus brings the heading into view only if necessary; no scroll lock.
    archiveHeading.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && selected !== null) {
      event.preventDefault();
      returnToArchive();
    }
  }

  return (
    <section
      id="historia"
      className={styles.archive}
      aria-labelledby="archive-title"
      onKeyDown={onKeyDown}
    >
      <div className={styles.exhibit} data-view={entry ? "detail" : "archive"}>
        <div className={styles.heading}>
          <p className={styles.kicker}>El archivo vivo</p>
          <h2 id="archive-title" ref={archiveHeading} tabIndex={-1}>La memoria<br />que suena.</h2>
          <p className={styles.intro}>Cuatro discos. Una historia que sigue sonando.</p>
        </div>

        <div className={styles.stage} role="group" aria-label="Exposición de portadas">
          <div className={styles.light} aria-hidden="true" />
          <div className={styles.floor} aria-hidden="true" />
          <div className={styles.orbit} aria-hidden="true">
            <span />
            <span />
          </div>
          <div className={styles.objects}>
            {archive.map((album, index) => {
              const slot = (index - anchor + count) % count;
              const active = selected === index;
              return (
                <button
                  key={album.year}
                  className={styles.object}
                  type="button"
                  data-slot={slot}
                  aria-label={`Explorar ${album.title}, ${album.year}`}
                  aria-pressed={active}
                  onClick={() => select(index)}
                >
                  <span className={styles.sleeve}>
                    <Image
                      src={album.image}
                      alt=""
                      width={album.year === "2000" ? 640 : 1200}
                      height={album.year === "2000" ? 640 : 1200}
                      unoptimized
                      draggable={false}
                      className={styles.cover}
                    />
                  </span>
                  <span className={styles.objectYear}>{album.year}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.details}>
          <div className={styles.caption} aria-live="polite" aria-atomic="true">
            {entry ? (
              <div className={styles.record} key={entry.year}>
                <p className={styles.meta}>Ficha del disco</p>
                <span className={styles.recordYear}>{entry.year}</span>
                <h3>{entry.title}</h3>
                <dl>
                  <div><dt>Sello</dt><dd>{entry.label}</dd></div>
                  {entry.catalog && <div><dt>Catálogo</dt><dd>{entry.catalog}</dd></div>}
                </dl>
              </div>
            ) : (
              <div className={styles.overview}>
                <span className={styles.range}>1998 — 2001</span>
                <p>Selecciona una portada para acercarte a su historia.</p>
              </div>
            )}
          </div>
          <div className={styles.controls} role="group" aria-label="Controles del archivo">
            <button type="button" className={styles.returnButton} onClick={returnToArchive} disabled={!entry}>
              <span aria-hidden="true">↶</span> Volver al archivo
            </button>
            <div className={styles.stepper}>
              <button type="button" aria-label="Disco anterior" disabled={!entry} onClick={() => select(anchor - 1)}>←</button>
              <button type="button" aria-label="Disco siguiente" disabled={!entry} onClick={() => select(anchor + 1)}>→</button>
            </div>
          </div>
        </div>

        <div className={styles.index} role="group" aria-label="Índice del archivo por año">
          <p>Explorar por año</p>
          <div className={styles.years}>
            {archive.map((album, index) => (
              <button
                key={album.year}
                type="button"
                aria-label={`Seleccionar ${album.year}: ${album.title}`}
                aria-pressed={selected === index}
                onClick={() => select(index)}
              >
                {album.year}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
