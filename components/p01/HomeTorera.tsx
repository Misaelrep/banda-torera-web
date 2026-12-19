"use client";
import { useState } from "react";
import Image from "next/image";
import { archive, logo } from "@/lib/archivo";
import styles from "./home.module.css";

const facebook = "https://www.facebook.com/BandaToreraDelValle1";
const experiences = [
  {title:"La rocola de los sentimientos", desc:"Una canción para alguien especial.", state:"En desarrollo"},
  {title:"Personalidad musical", desc:"Descubre tu firma musical.", state:"Próximamente"},
  {title:"Dos personas, una canción", desc:"Un recuerdo que se construye entre dos.", state:"Próximamente"},
];
export default function HomeTorera() {
 const [active,setActive]=useState(0);
 const [exp,setExp]=useState(0);
 const entry=archive[active];
 return <div className={styles.site}>
   <a href="#inicio" className={styles.skip}>Saltar al contenido</a>
   <header className={styles.header}>
    <a href="#inicio" aria-label="Banda Torera del Valle, inicio"><Image src={logo.src} alt={logo.alt} width={155} height={59} className={styles.logo} unoptimized /></a>
    <nav aria-label="Navegación principal"><a href="#historia">Historia</a><a href="#experiencias">Experiencias</a><a href="#contratacion">En vivo</a></nav>
    <a href="#contratacion" className={styles.topCta}>Consultar disponibilidad <span aria-hidden>↗</span></a>
   </header>
   <main id="inicio">
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.heroArt} aria-hidden="true"><Image src="/assets/p01/metal.webp" alt="" fill priority unoptimized sizes="100vw" /></div>
      <div className={styles.heroShade}/>
      <div className={styles.heroHalo} aria-hidden="true"/>
      <div className={styles.heroTop}><span>MÚSICA REGIONAL MEXICANA</span><span>1998 — PRESENTE</span></div>
      <div className={styles.heroContent}>
        <h1 id="hero-heading">TORERA</h1>
        <div className={styles.heroBottom}><div><p className={styles.heroPhrase}>La música que nos reúne.</p><p className={styles.muted}>Banda Torera del Valle</p></div><a className={styles.primary} href="#experiencias">Explorar experiencias <span aria-hidden>↗</span></a></div>
      </div>
      <a className={styles.scroll} href="#historia">Descubre nuestra historia <span aria-hidden>↓</span></a>
    </section>
    <section id="historia" className={styles.archive} aria-labelledby="archive-title">
      <div className={styles.sectionHeading}><div><p className={styles.kicker}>El archivo vivo</p><h2 id="archive-title">La memoria<br/>que suena.</h2></div><p>Cuatro discos. Una historia que sigue sonando.</p></div>
      <div className={styles.yearRail} aria-label="Selecciona un disco">{archive.map((a,i)=><button key={a.year} aria-pressed={i===active} onClick={()=>setActive(i)}>{a.year}<span/></button>)}</div>
      <div className={styles.archiveStage}>
       <div className={styles.covers}>{archive.map((a,i)=><button key={a.year} type="button" aria-pressed={i===active} aria-label={a.title+" "+a.year} onClick={()=>setActive(i)} className={i===active?styles.selectedCover:styles.cover}><Image src={a.image} alt={a.title} width={440} height={440} unoptimized /></button>)}</div>
       <div className={styles.recordInfo} aria-live="polite"><p className={styles.kicker}>{entry.year} · {entry.label}{entry.catalog?" / "+entry.catalog:""}</p><h3>{entry.title}</h3><div className={styles.controls}><button aria-label="Disco anterior" onClick={()=>setActive((active+archive.length-1)%archive.length)}>←</button><button aria-label="Disco siguiente" onClick={()=>setActive((active+1)%archive.length)}>→</button></div></div>
      </div>
    </section>
    <section className={styles.reunion} aria-labelledby="reunion-title">
       <div className={styles.stageArt}><Image src="/assets/p01/escenario.webp" alt="Ilustración conceptual de escenario con luces rojas" fill unoptimized sizes="(max-width: 800px) 100vw, 60vw"/></div>
       <div className={styles.reunionText}><p className={styles.kicker}>El reencuentro</p><h2 id="reunion-title">Del disco<br/>al escenario.</h2><p>La historia volvió a sonar.</p><Image src="/assets/p01/banda-detalle.webp" alt="Detalle de imagen promocional de Banda Torera del Valle" width={800} height={250} unoptimized className={styles.band}/></div>
       <small className={styles.conceptLabel}>Ambientación conceptual · fotografía de actuación pendiente</small>
    </section>
    <section id="experiencias" className={styles.experiences} aria-labelledby="experiences-title">
      <div className={styles.constellation}><Image src="/assets/p01/constelacion.webp" fill alt="Composición conceptual de una rocola, un disco, un prisma y dos mitades de cristal" sizes="(max-width: 800px) 100vw, 50vw" unoptimized/><div className={styles.constellationLine}/></div>
      <div className={styles.expContent}><p className={styles.kicker}>Experiencias de temporada</p><h2 id="experiences-title">Haz nuestra música<br/><em>parte de tu historia.</em></h2>
       <div className={styles.expList}>{experiences.map((e,i)=><button key={e.title} aria-pressed={exp===i} onClick={()=>setExp(i)}><span><strong>{e.title}</strong><small>{e.desc}</small></span><span aria-hidden>↗</span></button>)}</div>
       <div className={styles.expStatus} aria-live="polite"><span>{experiences[exp].state}</span><p>{exp===0?"Estamos preparando una nueva forma de dedicar canciones.": "Disponible en una próxima etapa."}</p></div>
      </div>
    </section>
    <section id="contratacion" className={styles.booking} aria-labelledby="booking-title">
      <p className={styles.kicker}>Torera en vivo</p><h2 id="booking-title">Lleva Torera<br/>a tu evento.</h2><div className={styles.bookingBottom}><p>Bailes · Lienzos charros · Palenques · Ferias<br/>Bodas · Teatros · Fiestas de pueblos</p><a className={styles.primary} href={facebook} target="_blank" rel="noreferrer">Consultar por Facebook <span aria-hidden>↗</span></a></div>
    </section>
   </main>
   <footer className={styles.footer}><Image src={logo.src} width={145} height={55} alt={logo.alt} unoptimized/><span>Vista previa de desarrollo · Material de ambientación conceptual</span><a href={facebook} target="_blank" rel="noreferrer">Facebook ↗</a></footer>
 </div>;
}
