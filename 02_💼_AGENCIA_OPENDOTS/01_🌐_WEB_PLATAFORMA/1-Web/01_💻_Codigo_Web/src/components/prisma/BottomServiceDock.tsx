import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Zap, Bot, Layout, ArrowRight, House, Grid2X2, FolderOpen, MessageCircle } from "lucide-react";
import { useLocation } from "react-router-dom";
import "./BottomServiceDock.css";
import { getDisplacementFilter } from "./liquidGlass";

interface BottomServiceDockProps {
  currentService?: "home" | "automatizaciones" | "chatbots" | "desarrollo-web" | "contacto";
}

export const BottomServiceDock: React.FC<BottomServiceDockProps> = ({ currentService = "home" }) => {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const glass = useRef<HTMLDivElement>(null);
  const { pathname, hash } = useLocation();
  const active = pathname === "/contacto" ? 3 : pathname !== "/" ? 1 : hash === "#portfolio" ? 2 : 0;
  useEffect(() => {
    const element = glass.current;
    if (!element || !CSS.supports("backdrop-filter", "url(#test)")) return;
    const resize = () => {
      const {width,height} = element.getBoundingClientRect();
      if (!width || !height) return;
      const filter = getDisplacementFilter({width:Math.round(width),height:Math.round(height),
        radius:Math.round(height/2),depth:10,strength:60,chromaticAberration:2});
      element.style.backdropFilter = `url("${filter}") brightness(1.1) saturate(1.5)`;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let last = window.scrollY;
    const scroll = () => {
      const current = window.scrollY;
      if (Math.abs(current - last) < 8) return;
      setHidden(!open && current > 180 && current > last);
      last = current;
    };
    window.addEventListener("scroll", scroll, {passive:true});
    return () => window.removeEventListener("scroll",scroll);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown",close);
    return () => window.removeEventListener("keydown",close);
  }, [open]);
  const services = [
    {
      id: "automatizaciones",
      title: "Automatizaciones IA",
      shortTitle: "Automatizaciones",
      mobileTitle: "IA",
      path: "/automatizaciones-ia",
      icon: <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />,
    },
    {
      id: "chatbots",
      title: "Chatbots IA",
      shortTitle: "Chatbots",
      mobileTitle: "Chatbots",
      path: "/chatbots-ia",
      icon: <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4" />,
    },
    {
      id: "desarrollo-web",
      title: "Desarrollo Web",
      shortTitle: "Web",
      mobileTitle: "Web",
      path: "/desarrollo-web",
      icon: <Layout className="w-3.5 h-3.5 sm:w-4 sm:h-4" />,
    },
  ];

  return (
    <nav
      aria-label="Navegación rápida de servicios"
      className={`mobile-dock fixed bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none select-none max-w-[96vw] sm:max-w-max ${hidden ? "dock-hidden" : ""}`}
    >
      <div className="dock-mobile pointer-events-auto">
        {open && <div id="dock-mobile-menu" className="dock-menu">
          {services.map(service => <Link key={service.id} to={service.path} onClick={() => setOpen(false)}>
            <span>{service.icon}{service.title}</span><ArrowRight size={17} />
          </Link>)}
        </div>}
        <div className="dock-pill">
          <div className="dock-liquid-filter" ref={glass} aria-hidden="true" />
          <span className="dock-indicator" style={{transform:`translateX(${(open ? 1 : active)*100}%)`}} />
          <Link to="/" className={`dock-tab ${!open && active===0 ? "is-active" : ""}`} onClick={() => setOpen(false)} aria-current={!open && active===0 ? "page" : undefined}><House/><span>Inicio</span></Link>
          <button type="button" className={`dock-tab ${open || active===1 ? "is-active" : ""}`} aria-expanded={open} aria-controls="dock-mobile-menu" onClick={() => setOpen(!open)}><Grid2X2/><span>Servicios</span></button>
          <a href="/#portfolio" className={`dock-tab ${!open && active===2 ? "is-active" : ""}`} onClick={() => setOpen(false)}><FolderOpen/><span>Proyectos</span></a>
          <Link to="/contacto" className={`dock-tab ${!open && active===3 ? "is-active" : ""}`} onClick={() => setOpen(false)} aria-current={!open && active===3 ? "page" : undefined}><MessageCircle/><span>Contacto</span></Link>
        </div>
      </div>
      <div className="dock-desktop pointer-events-auto inline-flex items-center gap-1 sm:gap-2 p-1.5 pl-2.5 sm:pl-3 pr-1.5 sm:pr-2 rounded-full bg-zinc-950/85 hover:bg-black border border-white/15 hover:border-[#C2A88F]/50 backdrop-blur-2xl transition-all duration-300 shadow-[0_20px_50px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.25)]">
        {/* Brand Home Link */}
        <Link
          to="/"
          className="group flex items-center gap-1.5 py-1 px-1.5 sm:px-2 rounded-full hover:bg-white/[0.08] transition-all cursor-pointer"
          title="Volver a la Home Principal de JRG Agency"
        >
          <div className="relative w-6 h-6 sm:w-7 sm:h-7 rounded-full overflow-hidden border border-[#C2A88F]/50 shadow-[0_0_10px_rgba(194,168,143,0.35)] shrink-0 group-hover:scale-105 transition-transform">
            <img
              src="/logoJRG.png"
              alt="Logo JRG Agency"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="hidden md:inline-block font-alata text-xs font-bold tracking-wider text-white group-hover:text-[#EFE8E1]">
            JRG <span className="text-[#C2A88F] font-normal">AGENCY</span>
          </span>
        </Link>

        {/* Divider */}
        <div className="w-px h-4 bg-white/20" />

        {/* Service Switcher Tabs */}
        <div className="flex items-center gap-1 font-mono text-[11px] sm:text-xs">
          {services.map((srv) => {
            const isActive = srv.id === currentService;
            return (
              <Link
                key={srv.id}
                to={srv.path}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full transition-all duration-200 ${
                  isActive
                    ? "bg-white/15 text-white border border-[#C2A88F]/60 shadow-[0_0_12px_rgba(194,168,143,0.3)] font-semibold"
                    : "text-zinc-400 hover:text-white hover:bg-white/[0.08]"
                }`}
              >
                <span className={isActive ? "text-[#C2A88F]" : "text-zinc-500"}>{srv.icon}</span>
                <span className="hidden sm:inline">{srv.shortTitle}</span>
                <span className="sm:hidden">{srv.mobileTitle}</span>
              </Link>
            );
          })}
        </div>

        {/* Divider */}
        <div className="w-px h-4 bg-white/20" />

        {/* Fast-track Contact Action Button */}
        <Link
          to="/contacto"
          className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full bg-[#C2A88F] hover:bg-[#D4BEA7] text-black text-[11px] sm:text-xs font-semibold tracking-wide transition-all shadow-[0_0_15px_rgba(194,168,143,0.4)] hover:scale-105 active:scale-95 shrink-0"
        >
          <span className="hidden sm:inline">Contacto</span>
          <span className="sm:hidden">Auditoría</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </nav>
  );
};

export default BottomServiceDock;
