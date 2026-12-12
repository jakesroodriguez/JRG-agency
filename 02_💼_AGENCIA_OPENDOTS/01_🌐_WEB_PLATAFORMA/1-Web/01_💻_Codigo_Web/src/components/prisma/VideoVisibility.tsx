import { useEffect } from "react";

export default function VideoVisibility() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const active = new Set<HTMLVideoElement>();
    const update = () => {
      for (const v of active) {
        if (document.hidden || motion.matches) v.pause();
        else if (v.paused) void v.play().catch(() => {});
      }
    };
    const observer = new IntersectionObserver(entries => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting && e.intersectionRatio >= .05) active.add(v);
        else { active.delete(v); v.pause(); }
      }
      update();
    }, {threshold:.05});
    document.querySelectorAll<HTMLVideoElement>("#hero video, #features video").forEach(v=>observer.observe(v));
    document.addEventListener("visibilitychange",update);
    motion.addEventListener("change",update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange",update); motion.removeEventListener("change",update); };
  }, []);
  return null;
}
