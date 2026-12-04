import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Loader from "./components/Loader";
import ParticleField from "./components/ParticleField";
import CursorGlow from "./components/CursorGlow";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import SkillsFactory from "./components/SkillsFactory";
import Projects from "./components/Projects";
import Certifications from "./components/Certifications";
import Education from "./components/Education";
import Contact from "./components/Contact";
import PortfolioLikes from "./components/PortfolioLikes";
import Footer from "./components/Footer";
import PortfolioCompanion from "./components/PortfolioCompanion";

export default function App() {
  const [booted, setBooted] = useState(false);
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative min-h-screen bg-ink-950">
      <ParticleField />
      <CursorGlow />

      <AnimatePresence>{!booted && <Loader onDone={() => setBooted(true)} />}</AnimatePresence>

      <motion.div
        initial={false}
        animate={{ opacity: booted ? 1 : 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.6 }}
        className="relative z-10"
        aria-hidden={!booted}
      >
        <Navbar />
        <main>
          <Hero />
          <About />
          <SkillsFactory />
          <Projects />
          <Certifications />
          <Education />
          <Contact />
          <PortfolioLikes />
        </main>
        <Footer />
      </motion.div>

      {booted && <PortfolioCompanion />}

      {/* global vignette + noise */}
      <div className="bg-noise pointer-events-none fixed inset-0 z-[70] opacity-[0.32] mix-blend-overlay" aria-hidden />
    </div>
  );
}
