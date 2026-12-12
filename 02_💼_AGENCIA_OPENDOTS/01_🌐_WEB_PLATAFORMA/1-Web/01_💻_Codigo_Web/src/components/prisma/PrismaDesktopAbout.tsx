import React, { useEffect, useRef } from "react";
import WordsPullUpMultiStyle, { TextSegment } from "./WordsPullUpMultiStyle";
import DitherReveal from "./DitherReveal";
import { getDisplacementFilter } from "./liquidGlass";
import "./AboutGlass.css";

export const PrismaDesktopAbout: React.FC = () => {
  const glassRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const glass = glassRef.current;
    if (!glass || !CSS.supports("backdrop-filter", "url(#test)")) return;
    const update = () => {
      const {width, height} = glass.getBoundingClientRect();
      if (!width || !height) return;
      const filter = getDisplacementFilter({width:Math.round(width),height:Math.round(height),
        radius:Math.min(32, Math.round(width/10)),depth:10,strength:48,chromaticAberration:2});
      glass.style.backdropFilter = `url("${filter}") brightness(1.1) saturate(1.5)`;
    };
    const observer = new ResizeObserver(update);
    observer.observe(glass);
    return () => observer.disconnect();
  }, []);

  const headingSegments: TextSegment[] = [
    {
      text: "Soy",
      className: "font-normal text-[#E1E0CC]",
    },
    {
      text: "Jakes Rodríguez,",
      className: "font-estrella text-[#EFE8E1] tracking-wide",
    },
    {
      text: "desarrollador creativo y de producto.",
      className: "italic font-serif text-[#C2A88F]",
    },
    {
      text: "Especializado en experiencias interactivas, interfaces 3D y sistemas de IA.",
      className: "font-normal text-[#E1E0CC]",
    },
  ];

  const bodyText =
    "A lo largo de los últimos años he liderado el diseño y desarrollo de plataformas digitales interactivas, entornos 3D en tiempo real y sistemas de inteligencia artificial para marcas y proyectos de alta exigencia. Fusiono rigor de ingeniería de software con sensibilidad estética cinematográfica para crear experiencias que destacan y convierten.";

  return (
    <section className="bg-black py-20 md:py-32 px-4 md:px-6 relative select-none overflow-hidden" id="about">
      {/* Interactive Dither Reveal Founder Portrait Background */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <DitherReveal
          image="/images/jakes_editorial_portrait.png"
          fit="cover"
          focusY={50}
          ditherStyle="bayer8"
          dotSize={4}
          revealRadius={320}
          revealSoftness={60}
          wave={true}
          waveSpeed={40}
          waveDensity={14}
          className="w-full h-full opacity-95"
        />
        {/* Soft edge gradients to seamlessly blend with top and bottom */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black to-transparent pointer-events-none z-[1]" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none z-[1]" />
      </div>

      {/* Liquid Glass Main Window */}
      <div className="about-glass max-w-5xl mx-auto text-center relative z-10">
        <div ref={glassRef} className="about-glass-filter" aria-hidden="true" />
        {/* Subtle radial ambient glow inside card */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-white/[0.03] rounded-full blur-3xl pointer-events-none" />

        {/* Small top label & Official Agency Emblem */}
        <div className="mb-6 md:mb-8 relative z-10">
          <div className="flex justify-center mb-5">
            <div className="relative group">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-[#DEDBC8] to-[#C2A88F] rounded-full blur-md opacity-25 group-hover:opacity-50 transition duration-500" />
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border border-[#C2A88F]/40 shadow-2xl bg-black/60 backdrop-blur-md p-1 flex items-center justify-center">
                <img
                  src="/logoJRG.png"
                  alt="JRG Agency"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
            </div>
          </div>
          <span className="text-[9px] sm:text-xs tracking-[0.16em] sm:tracking-[0.28em] uppercase font-alata px-3 sm:px-4 py-1 sm:py-1.5 rounded-full border border-[#C2A88F]/30 bg-[#C2A88F]/[0.06] backdrop-blur-md inline-block shadow-[0_0_15px_rgba(194, 168, 143,0.12)] text-[#C2A88F]">
            <span className="hidden sm:inline">DESARROLLO WEB & EXPERIENCIAS 3D</span>
            <span className="sm:hidden">DESARROLLO WEB & 3D</span>
          </span>
        </div>

        {/* Main heading with WordsPullUpMultiStyle */}
        <div className="about-heading max-w-3xl mx-auto text-center relative z-10">
          <WordsPullUpMultiStyle segments={headingSegments} delay={0.1} />
        </div>

        {/* Body paragraph with word-grouped letter opacity scrub */}
        <p
          className="about-body max-w-2xl mx-auto font-light text-center relative z-10"
          style={{ color: "#DEDBC8" }}
        >
          {bodyText}
        </p>

        {/* Bottom stats pill row */}
        <div className="about-stats border-t border-white/10 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:justify-center sm:items-center sm:gap-16 text-center sm:text-left relative z-10">
          <div>
            <div className="text-base sm:text-2xl font-bold" style={{ color: "#E1E0CC" }}>
              +5 Años
            </div>
            <div className="text-[10px] sm:text-xs text-gray-400 font-mono">Experiencia Web</div>
          </div>
          <div className="w-[1px] h-8 bg-white/10 hidden sm:block" />
          <div>
            <div className="text-base sm:text-2xl font-bold" style={{ color: "#E1E0CC" }}>
              3D & WebGL
            </div>
            <div className="text-[10px] sm:text-xs text-gray-400 font-mono">Three.js / Shaders</div>
          </div>
          <div className="w-[1px] h-8 bg-white/10 hidden sm:block" />
          <div>
            <div className="text-base sm:text-2xl font-bold" style={{ color: "#E1E0CC" }}>
              Agentes IA
            </div>
            <div className="text-[10px] sm:text-xs text-gray-400 font-mono">Orquestación LLM</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PrismaDesktopAbout;
