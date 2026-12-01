import { memo, useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { cn } from "../../utils/cn";
import ParticleLogoCanvas, {
  CANVAS_SIZE,
  type PointerState,
} from "./ParticleLogoCanvas";
import type { SkillItem } from "./skillsData";

export type SkillCardVariant = "hero" | "standard" | "trio" | "compact";

const VARIANT_CLASSES: Record<
  SkillCardVariant,
  {
    card: string;
    stage: string;
    logoWrap: string;
    svgLogo: string;
    lucideIcon: string;
    glow: string;
    title: string;
  }
> = {
  hero: {
    card: "p-4 sm:p-5",
    stage: "my-1.5 h-[112px] w-[112px] sm:h-[136px] sm:w-[136px]",
    logoWrap: "h-[74px] w-[74px] sm:h-[88px] sm:w-[88px]",
    svgLogo: "h-[74px] w-[74px] sm:h-[88px] sm:w-[88px]",
    lucideIcon: "h-[64px] w-[64px] sm:h-[76px] sm:w-[76px]",
    glow: "h-20 w-20 sm:h-24 sm:w-24",
    title: "text-base sm:text-[18px]",
  },
  standard: {
    card: "p-3.5 sm:p-4",
    stage: "my-1 h-[104px] w-[104px] sm:h-[124px] sm:w-[124px]",
    logoWrap: "h-[68px] w-[68px] sm:h-[80px] sm:w-[80px]",
    svgLogo: "h-[68px] w-[68px] sm:h-[80px] sm:w-[80px]",
    lucideIcon: "h-[58px] w-[58px] sm:h-[70px] sm:w-[70px]",
    glow: "h-16 w-16 sm:h-20 sm:w-20",
    title: "text-[14px] sm:text-[16px]",
  },
  trio: {
    card: "p-3 sm:p-3.5",
    stage: "my-1 h-[88px] w-[88px] sm:h-[104px] sm:w-[104px]",
    logoWrap: "h-[58px] w-[58px] sm:h-[68px] sm:w-[68px]",
    svgLogo: "h-[58px] w-[58px] sm:h-[68px] sm:w-[68px]",
    lucideIcon: "h-[50px] w-[50px] sm:h-[58px] sm:w-[58px]",
    glow: "h-14 w-14 sm:h-16 sm:w-16",
    title: "text-[13px] sm:text-[15px]",
  },
  compact: {
    card: "p-3 sm:p-3.5",
    stage: "my-1 h-[72px] w-[72px] sm:h-[80px] sm:w-[80px]",
    logoWrap: "h-[47px] w-[47px] sm:h-[52px] sm:w-[52px]",
    svgLogo: "h-[47px] w-[47px] sm:h-[52px] sm:w-[52px]",
    lucideIcon: "h-[40px] w-[40px] sm:h-[44px] sm:w-[44px]",
    glow: "h-12 w-12",
    title: "text-[13px] sm:text-[14px]",
  },
};

function SkillCard({
  skill,
  index,
  isActive,
  reducedMotion,
  variant = "standard",
  prominentBadge,
  className,
  onActivate,
  onDeactivate,
  onToggleTouch,
}: {
  skill: SkillItem;
  index: number;
  isActive: boolean;
  reducedMotion: boolean;
  variant?: SkillCardVariant;
  prominentBadge?: string;
  className?: string;
  onActivate: (id: string) => void;
  onDeactivate: (id: string) => void;
  onToggleTouch: (id: string) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const lucideHostRef = useRef<HTMLSpanElement>(null);
  const pointerRef = useRef<PointerState>({
    x: CANVAS_SIZE / 2,
    y: CANVAS_SIZE / 2,
    active: false,
    wake: null,
  });
  const lastPointerTypeRef = useRef<string>("mouse");

  const [sourceSvgEl, setSourceSvgEl] = useState<SVGSVGElement | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [burstNonce, setBurstNonce] = useState(0);

  // Cursor-reactive tilt & radial spotlight applied strictly to an inner
  // pointer-events-none visual layer so the 2D hit-test box never shifts.
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const rotateY = useSpring(normX, { stiffness: 220, damping: 24 });
  const rotateX = useSpring(normY, { stiffness: 220, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(160px circle at ${spotX}% ${spotY}%, rgba(34, 211, 238, 0.14), transparent 72%)`;

  useEffect(() => {
    if (skill.kind === "lucide" && lucideHostRef.current) {
      setSourceSvgEl(lucideHostRef.current.querySelector("svg"));
    }
  }, [skill.kind]);

  useEffect(() => {
    if (!isActive) {
      setCanvasReady(false);
      pointerRef.current.active = false;
    }
  }, [isActive]);

  const handleCanvasReady = useCallback(() => {
    setCanvasReady(true);
  }, []);

  const updatePointerCoords = useCallback(
    (clientX: number, clientY: number, cardEl: HTMLElement) => {
      const cardRect = cardEl.getBoundingClientRect();
      if (cardRect.width <= 0 || cardRect.height <= 0) return;

      const pxPct = ((clientX - cardRect.left) / cardRect.width) * 100;
      const pyPct = ((clientY - cardRect.top) / cardRect.height) * 100;

      spotX.set(pxPct);
      spotY.set(pyPct);

      if (!reducedMotion) {
        const dx = (clientX - cardRect.left) / cardRect.width - 0.5;
        const dy = (clientY - cardRect.top) / cardRect.height - 0.5;
        normX.set(dx * 8);
        normY.set(-dy * 8);
      }

      if (stageRef.current) {
        const stageRect = stageRef.current.getBoundingClientRect();
        const scaleX = stageRect.width > 0 ? CANVAS_SIZE / stageRect.width : 1;
        const scaleY = stageRect.height > 0 ? CANVAS_SIZE / stageRect.height : 1;
        pointerRef.current.x = (clientX - stageRect.left) * scaleX;
        pointerRef.current.y = (clientY - stageRect.top) * scaleY;
        pointerRef.current.active = true;
        pointerRef.current.wake?.();
      }
    },
    [normX, normY, reducedMotion, spotX, spotY]
  );

  const resetCardMotion = useCallback(() => {
    normX.set(0);
    normY.set(0);
    pointerRef.current.active = false;
    pointerRef.current.wake?.();
  }, [normX, normY]);

  const IconComp = skill.icon;
  const showCanvas = isActive && !reducedMotion;
  const hideStaticLogo = showCanvas && canvasReady;
  const v = VARIANT_CLASSES[variant];

  return (
    <button
      type="button"
      data-skill-card={skill.id}
      aria-pressed={isActive}
      aria-label={`${skill.name} — ${skill.categoryLabel}${
        reducedMotion ? "" : ", activate for particle effect"
      }`}
      onPointerDown={(e) => {
        lastPointerTypeRef.current = e.pointerType;
        if (e.pointerType === "touch") {
          updatePointerCoords(e.clientX, e.clientY, e.currentTarget);
        }
      }}
      onPointerEnter={(e) => {
        lastPointerTypeRef.current = e.pointerType;
        if (e.pointerType === "touch") return;
        updatePointerCoords(e.clientX, e.clientY, e.currentTarget);
        onActivate(skill.id);
      }}
      onPointerMove={(e) => {
        updatePointerCoords(e.clientX, e.clientY, e.currentTarget);
      }}
      onPointerUp={(e) => {
        if (e.pointerType === "touch") {
          pointerRef.current.active = false;
          pointerRef.current.wake?.();
        }
      }}
      onPointerCancel={() => {
        resetCardMotion();
      }}
      onPointerLeave={(e) => {
        resetCardMotion();
        if (e.pointerType !== "touch") {
          onDeactivate(skill.id);
        }
      }}
      onClick={(e) => {
        if (e.detail === 0) {
          if (isActive) {
            setBurstNonce((n) => n + 1);
          } else {
            onActivate(skill.id);
          }
          return;
        }
        if (lastPointerTypeRef.current === "touch") {
          onToggleTouch(skill.id);
        } else if (!isActive) {
          onActivate(skill.id);
        }
        setBurstNonce((n) => n + 1);
      }}
      onBlur={() => {
        resetCardMotion();
        onDeactivate(skill.id);
      }}
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border text-center outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-cyanx/70",
        isActive
          ? "border-cyan-400/45 bg-ink-800/80 shadow-[0_20px_50px_-24px_rgba(34,211,238,0.5)]"
          : prominentBadge
            ? "border-cyan-400/20 bg-ink-900/75 hover:border-cyan-400/40 hover:bg-ink-850/80"
            : "border-white/[0.08] bg-ink-900/65 hover:border-cyan-400/35 hover:bg-ink-850/75",
        className
      )}
    >
      {/* Inner visual tilt layer — pointer-events-none prevents hit-box oscillation */}
      <motion.div
        style={
          reducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformPerspective: 900,
              }
        }
        className={cn(
          "pointer-events-none relative flex h-full w-full flex-col items-center justify-between",
          v.card
        )}
      >
        {/* cursor-reactive spotlight */}
        {!reducedMotion && (
          <motion.span
            aria-hidden="true"
            style={{ background: spotlight }}
            className={cn(
              "pointer-events-none absolute inset-0 transition-opacity duration-300",
              isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            )}
          />
        )}

        {/* HUD corners */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-2 top-2 h-2 w-2 border-l border-t transition-colors duration-300",
            isActive
              ? "border-cyanx/80"
              : "border-white/15 group-hover:border-cyanx/50"
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r transition-colors duration-300",
            isActive
              ? "border-amberx/70"
              : "border-white/15 group-hover:border-amberx/45"
          )}
        />

        {/* top factory telemetry row */}
        <div className="relative z-10 flex w-full items-center justify-between font-mono text-[9px] tracking-[0.2em]">
          <span className="text-slate-500">
            {prominentBadge ? (
              <span className="text-amber-300/90">{prominentBadge}</span>
            ) : (
              skill.code
            )}
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full transition-colors duration-300",
                isActive
                  ? "anim-pulse-dot bg-emerald-400"
                  : "bg-slate-600 group-hover:bg-cyanx/80"
              )}
            />
            <span
              className={cn(
                "transition-colors duration-300",
                isActive ? "text-emerald-300" : "text-slate-500"
              )}
            >
              {isActive ? "ACTIVE" : "READY"}
            </span>
          </span>
        </div>

        {/* logo & single-canvas particle stage */}
        <div
          ref={stageRef}
          className={cn(
            "relative z-10 flex items-center justify-center",
            v.stage
          )}
        >
          {/* soft radial glow behind logo */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute rounded-full blur-2xl transition-opacity duration-500",
              v.glow,
              isActive ? "opacity-40" : "opacity-20 group-hover:opacity-35"
            )}
            style={{ backgroundColor: skill.accent }}
          />

          {/* Static SVG representation (hidden smoothly once Canvas takes over) */}
          <div
            className={cn(
              "relative flex items-center justify-center transition-opacity duration-150",
              v.logoWrap,
              !reducedMotion && !isActive && "anim-float-soft",
              hideStaticLogo ? "opacity-0" : "opacity-100"
            )}
            style={
              !reducedMotion && !isActive
                ? { animationDelay: `${(index % 5) * 0.55}s` }
                : undefined
            }
          >
            {skill.kind === "svg" && skill.svgRaw ? (
              <span
                aria-hidden="true"
                className={cn(
                  "skill-svg-logo block [&>svg]:h-full [&>svg]:w-full",
                  v.svgLogo
                )}
                dangerouslySetInnerHTML={{ __html: skill.svgRaw }}
              />
            ) : (
              IconComp && (
                <span
                  ref={lucideHostRef}
                  aria-hidden="true"
                  className={cn(
                    "flex items-center justify-center",
                    v.svgLogo
                  )}
                  style={{ color: skill.accent }}
                >
                  <IconComp className={v.lucideIcon} strokeWidth={1.85} />
                </span>
              )
            )}
          </div>

          {/* Single active Canvas instance mounted only on the active card */}
          {showCanvas && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <ParticleLogoCanvas
                skillId={skill.id}
                svgRaw={skill.svgRaw}
                sourceSvgEl={sourceSvgEl}
                accentColor={skill.accent}
                boostStroke={skill.kind === "lucide"}
                burstNonce={burstNonce}
                pointerRef={pointerRef}
                onReady={handleCanvasReady}
              />
            </div>
          )}
        </div>

        {/* skill label */}
        <div className="relative z-10 w-full border-t border-white/[0.06] pt-2.5">
          <p
            className={cn(
              "font-display font-bold tracking-tight text-slate-100 transition-colors group-hover:text-cyan-100",
              v.title
            )}
          >
            {skill.name}
          </p>
        </div>
      </motion.div>
    </button>
  );
}

export default memo(SkillCard);
