import { useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, FlipHorizontal2 } from "lucide-react";
import {
  CircleGeometry, Color, DirectionalLight, Float32BufferAttribute, Group,
  HemisphereLight, LatheGeometry, Mesh, MeshStandardMaterial, PerspectiveCamera,
  Quaternion, Scene, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from "three";

// Cross section in mm, starting at the centre of the recessed back.
function plateBody() {
  const section = [
    [0, -.1, 1], [27, -.1, 1], [29.5, -.1, .84], [29.9, -.1, .66],
    [30, -.21, .66], [30, -1.32, .84], [30.07, -1.46, 1], [30.18, -1.5, 1],
    [34.8, -1.5, 1], [34.94, -1.44, 1], [35, -1.30, 1],
    [35, 1.30, 1], [34.94, 1.44, 1], [34.8, 1.5, 1],
  ];
  const geometry = new LatheGeometry(section.map(([x, y]) => new Vector2(x, y)), 256);
  const colors = [];
  for (let i=0; i<geometry.attributes.position.count; i++) {
    const level = section[i % section.length][2];
    colors.push(level, level, level);
  }
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.rotateX(Math.PI / 2);
  return geometry;
}

function mount(canvas: HTMLCanvasElement, loaded: () => void, fallback: () => void) {
  const renderer = new WebGLRenderer({canvas, antialias: true, alpha: true});
  const scene = new Scene();
  const camera = new PerspectiveCamera(27, 1, 1, 500);
  camera.position.z = 181;
  const plate = new Group();
  const albedo = new TextureLoader().load("/images/nfc/estudio/cara.webp", () => {
    if (!disposed) { render(); loaded(); }
  }, undefined, () => { if (!disposed) fallback(); });
  albedo.colorSpace = SRGBColorSpace;
  albedo.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const face = new Mesh(new CircleGeometry(34.8, 256),
    new MeshStandardMaterial({map:albedo, color:0xeeeeec, roughness:.74}));
  face.position.z = 1.5;
  const body = new Mesh(plateBody(), new MeshStandardMaterial({
    color:0xeeeeec, vertexColors:true, roughness:.56,
  }));
  plate.add(face, body);
  scene.add(plate, new HemisphereLight(0xfffcf6,0xcacdd5,1.05));
  function light(color: string, power: number, x: number, y: number, z: number) {
    const lamp = new DirectionalLight(new Color(color), power);
    lamp.position.set(x,y,z);
    scene.add(lamp);
  }
  light("#ffffff", 2.08, -4, 5, 6);
  light("#c2a88f", 3.5, 6, 2, -3);
  light("#e2e8f0", .68, 3, -4, 4);
  let disposed = false;
  const render = () => renderer.render(scene, camera);
  const reset = () => {
    plate.rotation.set(-.13,-.31,-.06);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    render();
  };
  function resize() {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    render();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const rotate = (dx:number, dy:number) => {
    const axis = new Vector3(dy,dx,0);
    const angle = axis.length();
    if (!angle) return;
    plate.quaternion.premultiply(new Quaternion().setFromAxisAngle(axis.normalize(),angle)).normalize();
    render();
  };
  const zoom = (factor:number) => {
    camera.zoom = Math.max(.74, Math.min(2.35, camera.zoom*factor));
    camera.updateProjectionMatrix();
    render();
  };
  const pointers = new Map<number,Vector2>();
  const down = (e:PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, new Vector2(e.clientX,e.clientY));
    canvas.focus({preventScroll:true});
  };
  const move = (e:PointerEvent) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const next = new Vector2(e.clientX,e.clientY);
    if (pointers.size===1) {
      const speed = 4.6/canvas.clientHeight;
      rotate((next.x-p.x)*speed,(next.y-p.y)*speed);
    } else if (pointers.size===2) {
      const other = [...pointers.values()].find(v=>v!==p)!;
      if (p.distanceTo(other)>4) zoom(next.distanceTo(other)/p.distanceTo(other));
    }
    pointers.set(e.pointerId,next);
  };
  const up = (e:PointerEvent) => pointers.delete(e.pointerId);
  const key = (e:KeyboardEvent) => {
    switch(e.key) {
      case "ArrowUp": rotate(0,-.2); break;
      case "ArrowDown": rotate(0,.2); break;
      case "ArrowLeft": rotate(-.2,0); break;
      case "ArrowRight": rotate(.2,0); break;
      case "Home": reset(); break;
      case "+": case "=": zoom(1.2); break;
      case "-": zoom(1/1.2); break;
      default: return;
    }
    e.preventDefault();
  };
  canvas.addEventListener("pointerdown",down);
  canvas.addEventListener("pointermove",move);
  canvas.addEventListener("lostpointercapture",up);
  canvas.addEventListener("keydown",key);
  canvas.addEventListener("webglcontextlost",fallback);
  resize();
  reset();
  return {reset, zoom, flip:()=>rotate(Math.PI,0), destroy() {
    disposed=true;
    observer.disconnect();
    canvas.removeEventListener("pointerdown",down);
    canvas.removeEventListener("pointermove",move);
    canvas.removeEventListener("lostpointercapture",up);
    canvas.removeEventListener("keydown",key);
    canvas.removeEventListener("webglcontextlost",fallback);
    for (const mesh of [body,face]) { mesh.geometry.dispose(); mesh.material.dispose(); }
    albedo.dispose();
    renderer.dispose();
  }};
}

export default function NfcViewer({onFallback}:{onFallback:()=>void}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<ReturnType<typeof mount>>();
  const [ready,setReady] = useState(false);
  const [failed,setFailed] = useState(false);
  useEffect(() => {
    if (failed || !canvas.current) return;
    try { view.current = mount(canvas.current,()=>setReady(true),()=>setFailed(true)); }
    catch { setFailed(true); }
    return () => view.current?.destroy();
  },[failed]);
  if (failed) return <div className="nfc-unavailable">
    <p>Este navegador no ha podido cargar el modelo 3D.</p>
    <button type="button" onClick={onFallback}>Ver el vídeo 360°</button>
  </div>;
  return <div className="nfc-view">
    <div className="nfc-orbit">
      {!ready && <span role="status">Cargando la placa…</span>}
      <canvas ref={canvas} tabIndex={0} style={{opacity:ready ? 1 : 0}}
        aria-label="Placa NFC en 3D. Arrastra o usa las flechas para girar. Pulsa Inicio para volver." />
    </div>
    <div className="nfc-controls">
      <span>Arrastra para girar</span>
      <button type="button" aria-label="Alejar" onClick={()=>view.current?.zoom(.8)}><Minus size={17}/></button>
      <button type="button" aria-label="Acercar" onClick={()=>view.current?.zoom(1.25)}><Plus size={17}/></button>
      <button type="button" aria-label="Dar la vuelta" title="Dar la vuelta" onClick={()=>view.current?.flip()}><FlipHorizontal2 size={17}/></button>
      <button type="button" aria-label="Restablecer vista" title="Restablecer vista" onClick={()=>view.current?.reset()}><RotateCcw size={17}/></button>
    </div>
  </div>;
}
