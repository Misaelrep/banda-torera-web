"use client";
// H01 · La materia del sonido. The name is the sculpture seen from one
// calibrated point; the H1 stays in the document for assistive technology.
import { useEffect, useRef, useState } from "react";
import type { HeroHandle } from "./hero/scene";
import StaticTorera from "./hero/StaticTorera";
import styles from "./hero.module.css";

type Mode = "boot" | "motion" | "static";

export default function HeroTorera() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hero = useRef<HeroHandle | null>(null);
  const [mode, setMode] = useState<Mode>("boot");
  const [rest, setRest] = useState(false);
  const [boot, setBoot] = useState<"" | "static">("");

  useEffect(() => {
    const el = root.current!, st = stage.current!, cv = canvas.current!;
    const docEl = document.documentElement;
    // Header height drives the stage height and where it sticks.
    const header = document.querySelector("header");
    const measure = () => {
      const h = header?.getBoundingClientRect().height ?? 0;
      docEl.style.setProperty("--hdr", `${Math.round(h)}px`);
      docEl.style.setProperty("--hdr-stick", header && getComputedStyle(header).position === "sticky" ? `${Math.round(h)}px` : "0px");
    };
    measure();
    const ro = new ResizeObserver(() => {
      measure();
      hero.current?.resize();
    });
    if (header) ro.observe(header);
    ro.observe(st);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false, visible = false, seen = false, below = false;

    const progress = () => {
      const r = el.getBoundingClientRect();
      const span = el.offsetHeight - st.offsetHeight;
      const stick = parseFloat(getComputedStyle(st).top) || 0;
      const d = stick - r.top;
      // sub-pixel offsets of the sticky stage are not a scroll
      return span > 0 && d > 0.75 ? Math.min(1, d / span) : 0;
    };
    const activate = () => hero.current?.setActive(visible && !document.hidden);
    const onScroll = () => {
      const p = progress();
      el.dataset.handover = p > 0.02 ? "1" : "0";
      hero.current?.setScroll(p);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      // The page opened past the hero (direct link, restored scroll): the
      // reader meets the sculpture from below, already at rest — no intro.
      if (!seen && !visible) below = true;
      if (visible && !seen) {
        seen = true;
        if (below || progress() > 0.5) hero.current?.at(7);
      }
      activate();
    });
    const toStatic = () => {
      const atBoot = !hero.current;
      hero.current?.destroy();
      hero.current = null;
      if (disposed) return;
      // decided before any motion: the hand-over length is not needed
      if (atBoot) setBoot("static");
      setMode("static");
    };

    if (reduced.matches) {
      // CSS already shows the still; record the mode once the effect settles.
      Promise.resolve().then(toStatic);
    } else {
      import("./hero/scene")
        .then(({ createHero }) => {
          if (disposed) return;
          const h = createHero(cv, { onRest: () => setRest(true), onFail: toStatic });
          if (!h) return toStatic();
          hero.current = h;
          (window as unknown as { __hero: HeroHandle }).__hero = h;
          h.setScroll(progress());
          setMode("motion");
          io.observe(el);
        })
        .catch(toStatic);
    }
    const onMotionPref = () => reduced.matches && toStatic();
    reduced.addEventListener("change", onMotionPref);
    document.addEventListener("visibilitychange", activate);
    window.addEventListener("scroll", onScroll, { passive: true });

    // I01 · reflection under a fine pointer; I02 · deliberate taps only.
    const ndc = (e: PointerEvent): [number, number] => {
      const r = st.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
    };
    let down: { x: number; y: number; t: number; id: number } | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || e.pointerType === "pen") hero.current?.pointer(...ndc(e), true);
      if (down && e.pointerId === down.id && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) down = null;
    };
    const onLeave = () => hero.current?.pointer(0, 0, false);
    const onDown = (e: PointerEvent) => {
      if (!e.isPrimary || (e.target as Element).closest("a,button")) return;
      down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
    };
    const onUp = (e: PointerEvent) => {
      const d = down;
      down = null;
      if (!d || e.pointerId !== d.id || performance.now() - d.t > 450) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
      hero.current?.tap(...ndc(e));
    };
    const onCancel = () => (down = null);
    st.addEventListener("pointermove", onMove);
    st.addEventListener("pointerleave", onLeave);
    st.addEventListener("pointerdown", onDown);
    st.addEventListener("pointerup", onUp);
    st.addEventListener("pointercancel", onCancel);

    return () => {
      disposed = true;
      ro.disconnect();
      io.disconnect();
      reduced.removeEventListener("change", onMotionPref);
      document.removeEventListener("visibilitychange", activate);
      window.removeEventListener("scroll", onScroll);
      st.removeEventListener("pointermove", onMove);
      st.removeEventListener("pointerleave", onLeave);
      st.removeEventListener("pointerdown", onDown);
      st.removeEventListener("pointerup", onUp);
      st.removeEventListener("pointercancel", onCancel);
      hero.current?.destroy();
      hero.current = null;
    };
  }, []);

  return (
    <section ref={root} className={styles.hero} data-hero="" data-mode={mode} data-boot={boot || undefined} data-rest={rest ? "1" : "0"} aria-labelledby="hero-heading">
      <div ref={stage} className={styles.stage}>
        <StaticTorera className={styles.still} />
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        <h1 id="hero-heading" className={styles.title}>TORERA</h1>
        <div className={styles.foot}>
          <div className={styles.lead}>
            <p className={styles.phrase}>La música que nos reúne.</p>
            <a className={styles.explore} href="#historia">
              Explorar la historia <span aria-hidden="true">↓</span>
            </a>
          </div>
          {mode === "motion" && (
            <button type="button" className={styles.resonate} data-on={rest ? "1" : "0"} tabIndex={rest ? 0 : -1} aria-hidden={rest ? undefined : true} onClick={() => hero.current?.resonate()}>
              <span className={styles.ring} aria-hidden="true" />
              Hacer resonar la membrana
            </button>
          )}
        </div>
      </div>
      <noscript>
        <style>{"[data-hero-static]{opacity:1!important}[data-hero]{height:auto!important}"}</style>
      </noscript>
    </section>
  );
}
