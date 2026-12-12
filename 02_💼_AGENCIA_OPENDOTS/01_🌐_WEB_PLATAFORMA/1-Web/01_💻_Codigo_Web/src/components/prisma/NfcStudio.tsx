import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Box, ChevronLeft, ChevronRight, Images, Maximize2, Pause, Play, Rotate3D, X } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import "./NfcStudio.css";

const base = "/images/nfc/estudio/";
const NfcViewer = lazy(() => import("./NfcViewer"));
const modes = [
  ["promo","Vídeo",Play],
  ["viewer","Ver en 3D",Box],
  ["photos","Fotos",Images],
  ["giro","360°",Rotate3D],
] as const;
type Mode = typeof modes[number][0];
const shots = [
  ["portada", "Vista en perspectiva", "Placa blanca con menú en euskera y castellano, suspendida sobre fondo negro"],
  ["firma", "Detalle de la firma", "Detalle de la impresión a ras con la firma Powered by jrgagency.eus"],
  ["mesa", "En la mesa", "Vista oblicua de varias placas bicolor sobre una mesa negra"],
  ["serie", "Impresión en serie", "Cinco placas apiladas que muestran el perfil de 3 mm"],
  ["frente", "Vista frontal", "Ukitu eskatzeko, toca para pedir. Menú bilingüe con símbolo NFC"],
  ["dorso", "Reverso", "Rebaje circular para la etiqueta NFC y anillo de apoyo de 5 mm"],
] as const;

function StudioVideo({src, promo}: {src: string; promo: boolean}) {
  const clip = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [duration, setDuration] = useState(promo ? 12 : 8);
  const [failed, setFailed] = useState(false);
  const toggle = () => {
    const v = clip.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => setPlaying(false));
    else v.pause();
  };
  return (
    <div className="nfc-spin">
      <video ref={clip} aria-label={promo ? "Tu carta, a un toque. Presentación de la placa NFC" : "Giro de 360 grados de la placa NFC"}
        playsInline muted autoPlay={!reduced} loop={!reduced}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={e => setSeconds(e.currentTarget.currentTime)}
        onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
        onError={() => setFailed(true)} onClick={toggle}
        poster={src + "-960.webp"} src={src + ".mp4"} preload="metadata" />
      {failed ? <a href={src + ".mp4"}>Abrir vídeo</a> : (
        <div className="nfc-controls">
          <button type="button" onClick={toggle} aria-label={playing ? "Pausar vídeo" : "Reproducir vídeo"}>
            {playing ? <Pause size={17}/> : <Play size={17}/>}
          </button>
          <input type="range" min="0" max={duration} value={seconds} step="0.033333"
            aria-label="Posición del vídeo" aria-valuetext={seconds.toFixed(1) + " segundos"}
            onChange={e => {
              const t = e.currentTarget.valueAsNumber;
              if (clip.current) clip.current.currentTime = t;
              setSeconds(t);
            }} />
          <time>{'0:' + String(Math.floor(seconds)).padStart(2,'0')} / {'0:' + String(duration).padStart(2,'0')}</time>
          <a href={src + ".mp4"} target="_blank" rel="noopener noreferrer" aria-label="Abrir vídeo en otra pestaña">
            <Maximize2 size={16}/>
          </a>
        </div>
      )}
    </div>
  );
}

export default function NfcStudio() {
  const [mode,setMode] = useState<Mode>("promo");
  const [square,setSquare] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  const [index, setIndex] = useState(0);
  const [name, title, alt] = shots[index];
  const photos = mode === "photos";
  const suffix = square ? "-square" : "";
  const src = base + (photos ? name : mode) + suffix;
  const zoom = useRef<HTMLDialogElement>(null);
  const studio = useRef<HTMLElement>(null);
  const touch = useRef<{x: number; y: number} | null>(null);
  const step = (direction: number) => setIndex(i => (i + direction + shots.length) % shots.length);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setSquare(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (location.hash !== "#portfolio-nfc") return;
    const frame = requestAnimationFrame(() => {
      const target = studio.current;
      if (target) target.scrollIntoView({block: target.offsetHeight + 90 > window.innerHeight ? "start" : "center"});
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <article id="portfolio-nfc" ref={studio} className="nfc-studio" aria-label="Placas NFC de mesa">
      <div className="nfc-gallery">
        <div className="nfc-modes" role="group" aria-label="Explorar la placa">
          {modes.map(([id,label,Icon]) => (
            <button type="button" key={id} onClick={() => setMode(id)} aria-pressed={mode===id}>
              <Icon size={16}/>{label}
            </button>
          ))}
        </div>
        <div className="nfc-stage" data-mode={mode}
          onTouchStart={e => {
            const p = e.touches[0];
            touch.current = photos && e.touches.length === 1 ? {x:p.clientX, y:p.clientY} : null;
          }}
          onTouchEnd={e => {
            const start = touch.current;
            touch.current = null;
            if (!start) return;
            const dx = start.x - e.changedTouches[0].clientX;
            const dy = start.y - e.changedTouches[0].clientY;
            if (Math.abs(dx) > Math.max(45, Math.abs(dy))) step(Math.sign(dx));
          }}>
          {mode === "viewer" ? (
            <Suspense fallback={<div className="nfc-unavailable">Cargando visor 3D…</div>}>
              <NfcViewer onFallback={()=>setMode("giro")}/>
            </Suspense>
          ) : !photos ? (
            <StudioVideo key={src} src={src} promo={mode === "promo"}/>
          ) : (
            <button type="button" className="nfc-expand" onClick={() => zoom.current?.showModal()}
              aria-label={"Ampliar " + title.toLowerCase()}>
              <img key={name} src={src + ".webp"} alt={alt} draggable={false}
                srcSet={src + "-960.webp 960w, " + src + (square ? ".webp 1800w" : ".webp 2400w")}
                sizes="(max-width: 900px) 94vw, (max-width: 1340px) 55vw, 710px" />
              <span><Maximize2 size={16} /></span>
            </button>
          )}
        </div>
        {photos && <div className="nfc-caption">
          <span aria-live="polite" aria-atomic="true"><small>0{index+1} / 0{shots.length}</small>{title}</span>
          <button type="button" onClick={() => step(-1)} aria-label="Vista anterior"><ChevronLeft size={18}/></button>
          <button type="button" onClick={() => step(1)} aria-label="Vista siguiente"><ChevronRight size={18}/></button>
        </div>}
        <div className="nfc-thumbs" role="group" aria-label="Fotografías de la placa">
          {shots.map(([id, label], i) => (
            <button type="button" key={id} onClick={() => {setMode("photos"); setIndex(i);}} aria-label={label}
              title={label} aria-pressed={photos && i === index}>
              <img src={base + id + suffix + "-mini.webp"} alt="" />
            </button>
          ))}
        </div>
      </div>
      <div className="nfc-copy">
        <div className="nfc-kicker">Diseño de producto &nbsp; / &nbsp; Hostelería</div>
        <h3>Placas NFC<br/><em>de mesa</em></h3>
        <p>Acerca el móvil a la placa para abrir la carta del restaurante. Las instrucciones en euskera y castellano están impresas a ras de la superficie.</p>
        <dl>
          <div><dt>Diámetro</dt><dd>70 mm</dd></div>
          <div><dt>Grosor</dt><dd>3 mm</dd></div>
          <div><dt>Acabado</dt><dd>Blanco y negro mate</dd></div>
          <div><dt>Etiqueta NFC</dt><dd>En el reverso</dd></div>
        </dl>
        <div className="nfc-actions">
          <a href="https://wa.me/34613448185?text=Hola%20Jakes%2C%20me%20interesan%20las%20placas%20NFC%20de%20mesa.%20%C2%BFPodr%C3%ADa%20pedir%20una%20muestra%3F"
            target="_blank" rel="noopener noreferrer">Pedir una muestra <ArrowUpRight size={17}/></a>
          <a href="#contact">Personalizar mi placa <ChevronRight size={16}/></a>
        </div>
        <p className="nfc-credit">Visualización 3D · JRG Agency</p>
      </div>
      <dialog ref={zoom} className="nfc-zoom" aria-label={title} onClick={() => zoom.current?.close()}>
        <button type="button" aria-label="Cerrar ampliación"><X size={22}/></button>
        {photos && <img src={src + ".webp"} alt={alt} loading="lazy" />}
      </dialog>
    </article>
  );
}
