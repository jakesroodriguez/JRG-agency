import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useInView } from "framer-motion";

// Keep the scene mounted on return. Each renderer pauses outside its viewport.
export default function DeferredEffect({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "320px" });
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const query = matchMedia("(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const update = () => setEnabled(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return <div ref={ref} className="absolute inset-0">
    {enabled && near && <Suspense fallback={null}>{children}</Suspense>}
  </div>;
}
