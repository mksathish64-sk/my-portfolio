import { useEffect, useRef } from "react";

interface SampledPixel {
  ox: number;
  oy: number;
  color: string;
  size: number;
}

interface Particle extends SampledPixel {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface PointerState {
  x: number;
  y: number;
  active: boolean;
  wake: (() => void) | null;
}

const SAMPLE_CACHE = new Map<string, SampledPixel[]>();

export const CANVAS_SIZE = 160;
const LOGO_DRAW_SIZE = 104;
const LOGO_OFFSET = (CANVAS_SIZE - LOGO_DRAW_SIZE) / 2;
const SAMPLE_STEP = 2;

function normalizeSvgMarkup(
  rawSvg: string,
  accentColor: string,
  boostStroke: boolean
): string {
  let markup = rawSvg.trim();

  if (!/xmlns=/.test(markup)) {
    markup = markup.replace(
      "<svg",
      '<svg xmlns="http://www.w3.org/2000/svg"'
    );
  }

  // Ensure explicit width & height so drawImage scales reliably across browsers
  markup = markup.replace(/<svg\b([^>]*)>/i, (_match, attrs: string) => {
    const cleaned = attrs
      .replace(/\swidth=(["']).*?\1/gi, "")
      .replace(/\sheight=(["']).*?\1/gi, "");
    return `<svg${cleaned} width="${LOGO_DRAW_SIZE}" height="${LOGO_DRAW_SIZE}">`;
  });

  markup = markup.replace(/currentColor/g, accentColor);

  if (boostStroke) {
    markup = markup.replace(/stroke-width="[\d.]+"/gi, 'stroke-width="2.4"');
  }

  return markup;
}

async function sampleSkillPixels(
  skillId: string,
  svgMarkup: string
): Promise<SampledPixel[]> {
  const cached = SAMPLE_CACHE.get(skillId);
  if (cached) return cached;

  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;

  const img = new Image();
  img.width = LOGO_DRAW_SIZE;
  img.height = LOGO_DRAW_SIZE;

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`Failed to decode SVG for ${skillId}`));
    img.src = dataUrl;
  });

  const offscreen = document.createElement("canvas");
  offscreen.width = CANVAS_SIZE;
  offscreen.height = CANVAS_SIZE;
  const octx = offscreen.getContext("2d", { willReadFrequently: true });
  if (!octx) throw new Error("2D canvas context unavailable");

  octx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  octx.drawImage(
    img,
    LOGO_OFFSET,
    LOGO_OFFSET,
    LOGO_DRAW_SIZE,
    LOGO_DRAW_SIZE
  );

  const { data } = octx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  const pixels: SampledPixel[] = [];

  for (let y = 0; y < CANVAS_SIZE; y += SAMPLE_STEP) {
    for (let x = 0; x < CANVAS_SIZE; x += SAMPLE_STEP) {
      const idx = (y * CANVAS_SIZE + x) * 4;
      const a = data[idx + 3];
      if (a < 85) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const alpha = Math.min(1, a / 255);

      pixels.push({
        ox: x,
        oy: y,
        color: `rgba(${r},${g},${b},${alpha.toFixed(2)})`,
        size: 1.85 + ((x + y) % 3) * 0.28,
      });
    }
  }

  SAMPLE_CACHE.set(skillId, pixels);
  return pixels;
}

function applyDisintegrationBurst(particles: Particle[], strength = 1) {
  const cx = CANVAS_SIZE / 2;
  const cy = CANVAS_SIZE / 2;

  for (const p of particles) {
    const dx = p.ox - cx;
    const dy = p.oy - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;
    const swirlX = -ny;
    const swirlY = nx;
    const speed = (3.1 + Math.random() * 5.2) * strength;
    const swirl = (Math.random() - 0.5) * 4.2 * strength;

    p.vx += nx * speed + swirlX * swirl + (Math.random() - 0.5) * 1.8;
    p.vy += ny * speed + swirlY * swirl + (Math.random() - 0.5) * 1.8;
  }
}

export default function ParticleLogoCanvas({
  skillId,
  svgRaw,
  sourceSvgEl,
  accentColor,
  boostStroke = false,
  burstNonce,
  pointerRef,
  onReady,
}: {
  skillId: string;
  svgRaw?: string;
  sourceSvgEl: SVGSVGElement | null;
  accentColor: string;
  boostStroke?: boolean;
  burstNonce: number;
  pointerRef: React.RefObject<PointerState>;
  onReady?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  // Trigger another disintegration pulse on tap / click / keyboard trigger
  useEffect(() => {
    if (burstNonce > 0 && particlesRef.current.length > 0) {
      applyDisintegrationBurst(particlesRef.current, 1.05);
      pointerRef.current.wake?.();
    }
  }, [burstNonce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    let raf = 0;
    let loopRunning = false;
    let inViewport = true;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_SIZE * dpr;
    canvas.height = CANVAS_SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const resolveMarkup = (): string | null => {
      if (svgRaw) {
        return normalizeSvgMarkup(svgRaw, accentColor, boostStroke);
      }
      if (sourceSvgEl) {
        const serialized = new XMLSerializer().serializeToString(sourceSvgEl);
        return normalizeSvgMarkup(serialized, accentColor, boostStroke);
      }
      return null;
    };

    const stopLoop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      loopRunning = false;
    };

    const tick = () => {
      raf = 0;
      if (cancelled || document.hidden || !inViewport) {
        loopRunning = false;
        return;
      }

      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      const particles = particlesRef.current;
      const pointer = pointerRef.current;
      const repelRadius = 42;
      const repelRadiusSq = repelRadius * repelRadius;
      let maxSpeedSq = 0;
      let maxOffsetSq = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (pointer && pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < repelRadiusSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / repelRadius) * 3.6;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        // Spring reconstruction back to logo home coordinates
        p.vx += (p.ox - p.x) * 0.095;
        p.vy += (p.oy - p.y) * 0.095;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;
        maxSpeedSq = Math.max(maxSpeedSq, p.vx * p.vx + p.vy * p.vy);
        const offsetX = p.ox - p.x;
        const offsetY = p.oy - p.y;
        maxOffsetSq = Math.max(maxOffsetSq, offsetX * offsetX + offsetY * offsetY);

        const speedBoost = Math.min(0.65, (Math.abs(p.vx) + Math.abs(p.vy)) * 0.08);
        const renderSize = p.size + speedBoost;

        ctx.fillStyle = p.color;
        ctx.fillRect(
          p.x - renderSize * 0.5,
          p.y - renderSize * 0.5,
          renderSize,
          renderSize
        );
      }

      if (maxSpeedSq > 0.0004 || (!pointer.active && maxOffsetSq > 0.0625)) {
        raf = requestAnimationFrame(tick);
      } else {
        loopRunning = false;
      }
    };

    const startLoop = () => {
      if (!loopRunning && !cancelled && !document.hidden && inViewport) {
        loopRunning = true;
        raf = requestAnimationFrame(tick);
      }
    };

    pointerRef.current.wake = startLoop;

    const observer = new IntersectionObserver(
      (entries) => {
        inViewport = entries.some((entry) => entry.isIntersecting);
        if (inViewport) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const init = async () => {
      const markup = resolveMarkup();
      if (!markup) return;

      try {
        const template = await sampleSkillPixels(skillId, markup);
        if (cancelled) return;

        const instantiated: Particle[] = template.map((px) => ({
          ...px,
          x: px.ox,
          y: px.oy,
          vx: 0,
          vy: 0,
        }));

        applyDisintegrationBurst(instantiated, 1);
        particlesRef.current = instantiated;
        onReadyRef.current?.();
        startLoop();
      } catch {
        // Leave static SVG visible if rasterization fails
      }
    };

    void init();

    return () => {
      cancelled = true;
      stopLoop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (pointerRef.current.wake === startLoop) {
        pointerRef.current.wake = null;
      }
      particlesRef.current = [];
    };
  }, [skillId, svgRaw, sourceSvgEl, accentColor, boostStroke, pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      aria-hidden="true"
      className="pointer-events-none h-full w-full"
    />
  );
}

