import "./AmbientBackdrop.css";
import React from "react";
import { MotionConfig } from "framer-motion";
import PrismaDesktopHero from "./PrismaDesktopHero";
import PrismaDesktopAbout from "./PrismaDesktopAbout";
import PrismaDesktopFeatures from "./PrismaDesktopFeatures";
import PrismaDesktopPortfolio from "./PrismaDesktopPortfolio";
import PrismaDesktopMethod from "./PrismaDesktopMethod";
import PrismaDesktopProcess from "./PrismaDesktopProcess";
import PrismaDesktopMetrics from "./PrismaDesktopMetrics";
import PrismaDesktopContact from "./PrismaDesktopContact";
import PrismaHarvestFooter from "./PrismaHarvestFooter";
import CinematicCursor from "./CinematicCursor";
import BottomServiceDock from "./BottomServiceDock";
import { LandingConfigProvider, useLandingConfig } from "../../context/LandingConfigContext";
import "./glass.css";
import VideoVisibility from "./VideoVisibility";

const LandingContent: React.FC = () => {
  const { config } = useLandingConfig();

  // Map section IDs to components
  const renderSectionComponent = (id: string) => {
    switch (id) {
      case "hero":
        return <PrismaDesktopHero key="hero" />;
      case "about":
        return <PrismaDesktopAbout key="about" />;
      case "features":
        return <PrismaDesktopFeatures key="features" />;
      case "portfolio":
        return <PrismaDesktopPortfolio key="portfolio" />;
      case "method":
        return <PrismaDesktopMethod key="method" />;
      case "process":
        return <PrismaDesktopProcess key="process" />;
      case "metrics":
        return <PrismaDesktopMetrics key="metrics" />;
      case "contact":
        return <PrismaDesktopContact key="contact" />;
      case "footer":
        return <PrismaHarvestFooter key="footer" />;
      default:
        return null;
    }
  };

  // Sort sections by order and filter enabled
  const sortedSections = [...config.sections]
    .sort((a, b) => a.order - b.order)
    .filter((sec) => sec.enabled);

  return (
    <div className="prisma-scope isolate min-h-screen [&>section:not(#hero)]:bg-transparent text-[#E1E0CC] selection:bg-[#DEDBC8] selection:text-black relative pb-28 sm:pb-36">
      <div className="ambient-backdrop" aria-hidden="true"><div className="ambient-backdrop__glow ambient-backdrop__glow--one" /><div className="ambient-backdrop__glow ambient-backdrop__glow--two" /><div className="ambient-backdrop__texture" /></div>
      <VideoVisibility />

      {/* LUXURY INTERACTIVE MICRO-INTERACTIONS */}
      <CinematicCursor />

      {/* RENDER DYNAMIC ORDERED SECTIONS */}
      {sortedSections.map((sec) => renderSectionComponent(sec.id))}

      {/* FLOATING BOTTOM SERVICE DOCK (MOBILE & DESKTOP ERGONOMICS) */}
      <BottomServiceDock currentService="home" />
    </div>
  );
};

export const PrismaDesktopLanding: React.FC = () => {
  return (
    <LandingConfigProvider>
      <MotionConfig reducedMotion="user"><LandingContent /></MotionConfig>
    </LandingConfigProvider>
  );
};

export default PrismaDesktopLanding;
