"use client";
import { useState } from "react";
import Image from "next/image";
import { logo } from "@/lib/archivo";
import LiveArchive from "./LiveArchive";
import HeroTorera from "./HeroTorera";
import styles from "./home.module.css";

const facebook = "https://www.facebook.com/BandaToreraDelValle1";
const experiences = [
  {title:"La rocola de los sentimientos", desc:"Una canción para alguien especial.", state:"En desarrollo"},
  {title:"Personalidad musical", desc:"Descubre tu firma musical.", state:"Próximamente"},
  {title:"Dos personas, una canción", desc:"Un recuerdo que se construye entre dos.", state:"Próximamente"},
];
export default function HomeTorera() {
 const [exp,setExp]=useState(0);
 return <div className={styles.site}>
   <a href="#inicio" className={styles.skip}>Saltar al contenido</a>
   <header className={styles.header}>
    <a href="#inicio" className={styles.ident} aria-label="Banda Torera del Valle, inicio">Banda Torera del Valle</a>
    <nav aria-label="Navegación principal"><a href="#historia">Historia</a><a href="#experiencias">Experiencias</a><a href="#contratacion">En vivo</a></nav>
    <a href="#contratacion" className={styles.topCta}>Consultar disponibilidad <span aria-hidden>↗</span></a>
   </header>
   <main id="inicio">
    <HeroTorera />
    <LiveArchive />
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
