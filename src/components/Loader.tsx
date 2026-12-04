import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import "./loader.css";

const BOOT_STAGES = [
  "Initializing portfolio system",
  "Preparing skill modules",
  "Loading project assets",
  "Establishing interface",
];
const PROGRESS_CIRCUMFERENCE = 2 * Math.PI * 114;
const TICK_MARKS = Array.from({ length: 60 }, (_, index) => ({
  angle: index * 6,
  major: index % 5 === 0,
}));

function usePrefersReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  return reducedMotion;
}

export default function Loader({ onDone }: { onDone: () => void }) {
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    let completed = false;
    let stageFrame = 0;
    let finishFrame = 0;
    const advanceTo = (nextStage: number) => {
      setStage((currentStage) => Math.max(currentStage, nextStage));
    };
    const onDomReady = () => advanceTo(2);
    const onPageReady = () => {
      if (completed) return;
      completed = true;
      advanceTo(3);
      setReady(true);
      finishFrame = window.requestAnimationFrame(onDone);
    };

    stageFrame = window.requestAnimationFrame(() => advanceTo(1));
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", onDomReady, { once: true });
    } else {
      advanceTo(2);
    }

    if (document.readyState === "complete") {
      onPageReady();
    } else {
      window.addEventListener("load", onPageReady, { once: true });
    }

    return () => {
      window.cancelAnimationFrame(stageFrame);
      window.cancelAnimationFrame(finishFrame);
      document.removeEventListener("DOMContentLoaded", onDomReady);
      window.removeEventListener("load", onPageReady);
    };
  }, [onDone]);

  return (
    <motion.div
      className={`loader-screen ${reducedMotion ? "is-reduced-motion" : ""} ${ready ? "is-ready" : ""}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(6px)" }}
      transition={{
        duration: reducedMotion ? 0 : 0.48,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="loader-ambient" aria-hidden="true" />
      <main className="loader-content">
        <p className="loader-ident">
          <span className="loader-ident-mark" />
          SATHISH KUMAR M <span>//</span> PORTFOLIO SYSTEM
        </p>

        <div className="loader-interface">
          <span className="loader-hud-label loader-hud-label--north">
            CORE ARRAY <span>01</span>
          </span>
          <span className="loader-hud-label loader-hud-label--west">
            SYS <span>•</span> {ready ? "ONLINE" : "SYNC"}
          </span>
          <span className="loader-hud-label loader-hud-label--east">
            NODE <span>•</span> 01
          </span>
          <span className="loader-hud-label loader-hud-label--south">
            INTERFACE INITIALIZATION
          </span>

          <svg
            className="loader-circuit"
            viewBox="0 0 320 320"
            role="progressbar"
            aria-label="Portfolio initialization"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={ready ? 100 : undefined}
            aria-valuetext={ready ? "System online" : "Waiting for page resources"}
          >
            <g className="loader-ring loader-ring--outer">
              <circle cx="160" cy="160" r="151" />
            </g>
            <g className="loader-ring loader-ring--counter">
              <circle cx="160" cy="160" r="138" />
            </g>
            <g className="loader-ring loader-ring--inner">
              <circle cx="160" cy="160" r="96" />
            </g>
            <g className="loader-ticks">
              {TICK_MARKS.map(({ angle, major }) => (
                <line
                  key={angle}
                  x1="160"
                  y1="4"
                  x2="160"
                  y2={major ? "15" : "9"}
                  className={major ? "is-major" : ""}
                  transform={`rotate(${angle} 160 160)`}
                />
              ))}
            </g>
            <g className="loader-orbit loader-orbit--outer">
              <circle className="loader-particle loader-particle--cyan" cx="160" cy="20" r="2.7" />
              <circle className="loader-particle loader-particle--amber" cx="160" cy="20" r="1.7" transform="rotate(118 160 160)" />
              <circle className="loader-particle loader-particle--blue" cx="160" cy="20" r="1.4" transform="rotate(241 160 160)" />
            </g>
            <g className="loader-orbit loader-orbit--inner">
              <circle className="loader-particle loader-particle--blue" cx="160" cy="46" r="1.8" />
              <circle className="loader-particle loader-particle--cyan" cx="160" cy="46" r="1.3" transform="rotate(173 160 160)" />
            </g>
            <path className="loader-scan-line" d="M160 160V24" />

            <circle className="loader-progress-track" cx="160" cy="160" r="114" />
            <g className={`loader-progress-spin ${ready ? "is-complete" : ""}`}>
              <circle
                className="loader-progress-arc"
                cx="160"
                cy="160"
                r="114"
                strokeDasharray="152 716"
              />
            </g>
            <circle
              className={`loader-progress-complete ${ready ? "is-complete" : ""}`}
              cx="160"
              cy="160"
              r="114"
              strokeDasharray={`${PROGRESS_CIRCUMFERENCE} ${PROGRESS_CIRCUMFERENCE}`}
              strokeDashoffset={ready ? 0 : PROGRESS_CIRCUMFERENCE}
            />

            <circle className="loader-core-ring" cx="160" cy="160" r="77" />
            <circle className="loader-core-ring loader-core-ring--inner" cx="160" cy="160" r="63" />
            <path className="loader-core-axis" d="M160 91V229M91 160H229" />
            <path className="loader-core-diamond" d="M160 119L197 160L160 201L123 160Z" />
            <circle className="loader-core-point" cx="160" cy="160" r="5" />
          </svg>

          <div className="loader-core" aria-hidden="true">
            <span className="loader-core-aura" />
            <span className="loader-core-caption">SYSTEM</span>
            <strong>CORE</strong>
            <span className="loader-core-value">{ready ? "100%" : "SYNC"}</span>
          </div>
        </div>

        <div className="loader-diagnostics" role="status" aria-live="polite" aria-atomic="true">
          <div className="loader-diagnostics-heading">
            <span>STARTUP DIAGNOSTICS</span>
            <span className={ready ? "is-online" : ""}>
              {ready ? "COMPLETE" : "IN PROGRESS"}
            </span>
          </div>
          <div className="loader-diagnostics-lines">
            {BOOT_STAGES.slice(0, stage + 1).map((message, index) => (
              <p
                key={message}
                className={
                  ready || index < stage
                    ? "is-complete"
                    : "is-current"
                }
              >
                <span aria-hidden="true">{ready || index < stage ? "✓" : "·"}</span>
                {message}
              </p>
            ))}
            {ready && (
              <p className="loader-system-online">
                <span aria-hidden="true">✓</span>
                System online
              </p>
            )}
          </div>
        </div>
      </main>
    </motion.div>
  );
}
