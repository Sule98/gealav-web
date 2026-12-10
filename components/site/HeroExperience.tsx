"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useReducedMotion, useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { Arrow, SoundIcon } from "./Icons";

const ambientVolume = .35;

// Sonido ambiente opcional: siempre empieza apagado y solo suena si la persona lo activa.
// Se funde al entrar y salir, y se detiene mientras la portada no está a la vista o la pestaña queda oculta.
function fadeTo(el: HTMLAudioElement, to: number, frame: { id: number }, onBlocked: () => void) {
  cancelAnimationFrame(frame.id);
  if (to > 0 && el.paused) { el.volume = 0; el.play().catch(onBlocked); }
  const from = el.volume, start = performance.now();
  const step = (now: number) => {
    // La marca de tiempo del primer fotograma puede ser anterior a `start`: se acota a [0, 1].
    const k = Math.min(Math.max((now - start) / 600, 0), 1);
    el.volume = Math.min(Math.max(from + (to - from) * k, 0), 1);
    if (k < 1) frame.id = requestAnimationFrame(step); else if (to === 0) el.pause();
  };
  frame.id = requestAnimationFrame(step);
}

function useAmbientSound(section: RefObject<HTMLElement | null>) {
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const node = section.current, el = audio.current; if (!node || !el) return;
    const frame = { id: 0 };
    let visible = true;
    const sync = () => fadeTo(el, on && visible && !document.hidden ? ambientVolume : 0, frame, () => setOn(false));
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: .15 });
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); cancelAnimationFrame(frame.id); };
  }, [on, section]);
  // La reproducción arranca dentro del clic para que Safari la acepte; el efecto se encarga del fundido.
  const toggle = () => {
    const el = audio.current;
    if (!on && el?.paused) { el.volume = 0; el.play().catch(() => setOn(false)); }
    setOn(!on);
  };
  return [audio, on, toggle] as const;
}

// Del clip de fondo solo se repiten los primeros segundos.
const loopSeconds = 5;
const steps = [
  { title: "Nutrición animal", detail: "Alimentos balanceados para las aves" },
  { title: "Producción avícola", detail: "Huevos y carne de aves" },
  { title: "Comercialización", detail: "Alimentos para las familias cubanas" },
];

export default function HeroExperience() {
  const film = useRef<HTMLElement>(null);
  const clip = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLElement>(null);
  const [ambient, soundOn, toggleSound] = useAmbientSound(stage);
  const reducedMotion = useReducedMotion();
  useEffect(() => { if (reducedMotion) clip.current?.pause(); }, [reducedMotion]);
  // El vídeo pesa 4,4 MB: en conexiones lentas retrasaba las imágenes. Se muestra al instante su primer
  // fotograma (poster) y el vídeo se pide cuando la página ya cargó; con ahorro de datos, 2G o movimiento
  // reducido se queda la imagen fija.
  const [videoSrc, setVideoSrc] = useState<string>();
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (reducedMotion || connection?.saveData || /2g/.test(connection?.effectiveType ?? "")) return;
    const start = () => setVideoSrc("/video/pollitos-cesped.mp4");
    if (document.readyState === "complete") { start(); return; }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [reducedMotion]);
  // La fotografía entra como tarjeta y crece hasta ocupar la pantalla mientras la sección permanece fijada.
  const { scrollYProgress } = useScroll({ target: film, offset: ["start end", "end end"] });
  const frameScale = useTransform(scrollYProgress, [0, .75], [.7, 1]);
  const frameRadius = useTransform(scrollYProgress, [.35, .78], [44, 0]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1.25, 1]);
  const captionOpacity = useTransform(scrollYProgress, [.7, .9], [0, 1]);
  const captionY = useTransform(scrollYProgress, [.7, .9], [40, 0]);
  const reveal = reducedMotion ? { opacity: 1 } : { opacity: [0, 1], y: [26, 0] };
  const rise = reducedMotion ? { opacity: 1 } : { y: ["110%", "0%"] };
  const line = (index: number) => ({ initial: false as const, whileInView: rise, viewport: { once: true }, transition: { duration: 1.1, delay: reducedMotion ? 0 : .1 + index * .12, ease: [.22, 1, .36, 1] as const } });
  return <>
    <section ref={stage} id="inicio" className="stage">
      <div className="stage-motion" aria-hidden="true"><video ref={clip} src={videoSrc} poster="/images/pollitos-cesped-poster.webp" autoPlay muted loop playsInline preload="auto" onTimeUpdate={event => { if (event.currentTarget.currentTime >= loopSeconds) event.currentTarget.currentTime = 0; }} /></div>
      <audio ref={ambient} src="/audio/pollitos-ambiente.mp3" loop preload="none" />
      <div className="stage-inner">
        <m.div className="stage-kicker" initial={false} whileInView={reveal} viewport={{ once: true }} transition={{ duration: .7 }}><span className="chip">Grupo Empresarial de Alimentos y Aves</span><em className="script">hecho en Cuba</em><button type="button" className="stage-sound" aria-pressed={soundOn} onClick={toggleSound} title="Sonido ambiente: «Chicks and Cock Sound», Ready Street (Wikimedia Commons), CC BY-SA 4.0"><SoundIcon on={soundOn} /><span>{soundOn ?"Sonido activado" : "Activar sonido"}</span></button></m.div>
        <h1 className="stage-title">
          <span className="stage-line"><m.span {...line(0)}>Alimentos </m.span></span>
          <span className="stage-line"><m.span {...line(1)}>y aves </m.span></span>
          <span className="stage-line stage-line-accent"><m.span {...line(2)}>para Cuba.</m.span></span>
        </h1>
        <div className="stage-foot">
          <m.p initial={false} whileInView={reveal} viewport={{ once: true }} transition={{ duration: .7, delay: reducedMotion ? 0 : .5 }}>Huevos, carne de aves y alimentos balanceados. Conoce lo que hacemos y las empresas que lo hacen posible.</m.p>
          <m.div className="stage-actions" initial={false} whileInView={reveal} viewport={{ once: true }} transition={{ duration: .7, delay: reducedMotion ? 0 : .6 }}><Link href="/productos" className="button button-red">Explorar productos <Arrow /></Link><Link href="/nosotros" className="button button-ink">Conocer GEALAV <Arrow /></Link></m.div>
        </div>
        <div className="stage-badge" aria-hidden="true"><svg className="stage-badge-ring" viewBox="0 0 200 200"><defs><path id="stage-badge-arc" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs><text><textPath href="#stage-badge-arc" textLength="484">PRODUCCIÓN AVÍCOLA · ALIMENTOS BALANCEADOS · </textPath></text></svg><Image src="/logo_h.png" width={240} height={302} alt="" priority /></div>
      </div>
    </section>
    <section ref={film} className="film" aria-label="La actividad avícola">
      <div className="film-sticky">
        <m.div className="film-frame" style={reducedMotion ? undefined : { scale: frameScale, borderRadius: frameRadius }}>
          <m.div className="film-media" style={reducedMotion ? undefined : { scale: mediaScale }}><Image src="/images/campo-hero-v3.webp" alt="Gallinas blancas y huevos en un paisaje agrícola al amanecer; imagen ilustrativa" fill sizes="100vw" /></m.div>
          <div className="film-shade" />
          <m.div className="container film-content" style={reducedMotion ? undefined : { opacity: captionOpacity, y: captionY }}>
            <div className="film-main"><span className="chip">La cadena de producción avícola</span><strong>Del campo<br />a la mesa.</strong><p>La producción avícola conecta el cuidado de las aves, la alimentación animal y la comercialización. Cada etapa forma parte de un mismo propósito: contribuir a la alimentación de las familias cubanas.</p><Link href="/del-campo-a-la-mesa" className="button button-yellow">Conocer la cadena <Arrow /></Link></div>
            <div className="film-side"><ol className="film-steps">{steps.map((step, index) => <li key={step.title}><span>0{index + 1}</span><div><strong>{step.title}</strong><small>{step.detail}</small></div></li>)}</ol><small className="film-note">Imagen ilustrativa de la actividad avícola</small></div>
          </m.div>
        </m.div>
      </div>
    </section>
  </>;
}
