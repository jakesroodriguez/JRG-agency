import { useEffect, useRef } from "react";

// Warm shadows, midtones and highlights sampled from hero-bg.mp4.
const palette = ["#35322c", "#816457", "#f2ebd6"];
const glyphs = " .:~-+=*#";

export default function AsciiBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const strip = document.createElement("canvas");
    const ink = strip.getContext("2d");
    if (!ink) return;

    let cell = 0;
    let timer: number | undefined;
    let time = 0;
    let last = performance.now();

    // Rasterize once per size so the animation only copies small tiles.
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      const scale = Math.min(window.devicePixelRatio, 2);
      cell = Math.round(Math.max(11, Math.sqrt(w * h / 12000)) * scale);
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      strip.width = cell * 64;
      strip.height = cell;
      ink.font = `${cell}px monospace`;
      ink.textAlign = "center";
      ink.textBaseline = "middle";
      for (let i = 1; i < 64; i++) {
        const level = i / 63;
        ink.fillStyle = palette[i < 25 ? 0 : i < 49 ? 1 : 2];
        ink.globalAlpha = level * (i < 25 ? 0.62 : i < 49 ? 0.35 : 0.19);
        ink.fillText(glyphs[Math.ceil(level * (glyphs.length - 1))], (i + 0.5) * cell, cell / 2);
      }
      paint();
    };

    const paint = () => {
      window.clearTimeout(timer);
      if (document.hidden || !cell) return;
      const now = performance.now();
      time += Math.min(now - last, 120) * 0.00022;
      last = now;
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      for (let x = 0; x < width; x += cell) {
        const u = x / width;
        const edge = Math.pow(Math.abs(2 * u - 1), 1.4);
        const bend = 1.6 * Math.sin(6 * u + time) + Math.cos(10 * u - time);
        for (let y = 0; y < height; y += cell) {
          const v = y / height;
          const wave = 10 * v + bend + 0.8 * Math.sin(5 * v - time + u * 4);
          const folds = Math.cos(wave + time) + 0.45 * Math.sin(2.7 * wave - time);
          const strength = (folds + 0.48) * (0.18 + edge * 0.42);
          if (strength < 0.06) continue;
          const tile = Math.min(63, Math.floor(strength * 63));
          ctx.drawImage(strip, tile * cell, 0, cell, cell, x, y, cell, cell);
        }
      }
      if (!motion.matches) timer = window.setTimeout(paint, 80);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", paint);
    motion.addEventListener("change", paint);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", paint);
      motion.removeEventListener("change", paint);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 w-full h-full -z-10 pointer-events-none" />;
}
