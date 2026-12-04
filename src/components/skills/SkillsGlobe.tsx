import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { SkillItem } from "./skillsData";
import "./skills-globe.css";

interface GlobePoint {
  x: number;
  y: number;
  z: number;
  transform: string;
}

interface GlobeRotation {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
}

interface GlobePointer {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  lastTime: number;
  mode: "pending" | "rotate" | "scroll";
}

function createGlobePoints(
  count: number,
  radiusVariable = "--skill-globe-radius",
  angleOffset = 0
): GlobePoint[] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  return Array.from({ length: count }, (_, index) => {
    const y = 1 - (2 * (index + 0.5)) / count;
    const ringRadius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * (index + angleOffset);
    const x = Math.cos(angle) * ringRadius;
    const z = Math.sin(angle) * ringRadius;
    const polar = Math.acos(y);
    const longitude = Math.atan2(x, z);

    return {
      x,
      y,
      z,
      transform: `translate(-50%, -50%) rotateY(${longitude}rad) rotateX(${polar - Math.PI / 2}rad) translateZ(var(${radiusVariable}))`,
    };
  });
}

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

export default function SkillsGlobe({ skills }: { skills: SkillItem[] }) {
  const reducedMotion = usePrefersReducedMotion();
  const globeSkills = useMemo(() => [...skills, ...skills], [skills]);
  const iconPoints = useMemo(
    () => createGlobePoints(globeSkills.length),
    [globeSkills.length]
  );
  const particlePoints = useMemo(
    () => createGlobePoints(48, "--skill-globe-particle-radius", 0.5),
    []
  );
  const rotatorRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const particleRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const pointerRef = useRef<GlobePointer | null>(null);
  const rotationRef = useRef<GlobeRotation>({
    x: -8,
    y: 0,
    velocityX: 0,
    velocityY: 0,
  });

  const updateGlobe = useCallback(() => {
    const rotation = rotationRef.current;
    const rotator = rotatorRef.current;
    if (!rotator) return;

    rotator.style.transform = `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`;
    const xAngle = (rotation.x * Math.PI) / 180;
    const yAngle = (rotation.y * Math.PI) / 180;
    const sinX = Math.sin(xAngle);
    const cosX = Math.cos(xAngle);
    const sinY = Math.sin(yAngle);
    const cosY = Math.cos(yAngle);

    const updateDepth = (
      point: GlobePoint,
      item: HTMLSpanElement | null,
      baseOpacity: number,
      opacityRange: number
    ) => {
      if (!item) return;

      const depthAfterY = -point.x * sinY + point.z * cosY;
      const depth = point.y * sinX + depthAfterY * cosX;
      const frontness = Math.max(0, Math.min(1, (depth + 1) / 2));
      item.style.opacity = (baseOpacity + frontness * opacityRange).toFixed(3);
      item.style.setProperty(
        "--skill-depth-scale",
        (0.78 + frontness * 0.22).toFixed(3)
      );
    };

    iconPoints.forEach((point, index) => {
      updateDepth(point, itemRefs.current[index], 0.16, 0.84);
    });
    particlePoints.forEach((point, index) => {
      updateDepth(point, particleRefs.current[index], 0.08, 0.48);
    });
  }, [iconPoints, particlePoints]);

  useEffect(() => {
    if (reducedMotion) {
      updateGlobe();
      return;
    }

    let frame = 0;
    let previousTime = 0;
    const animate = (time: number) => {
      const delta = previousTime
        ? Math.min(time - previousTime, 32)
        : 16;
      previousTime = time;

      if (pointerRef.current?.mode !== "rotate") {
        const rotation = rotationRef.current;
        rotation.x += rotation.velocityX * delta;
        rotation.y += rotation.velocityY * delta + delta * 0.0035;
        rotation.x = Math.max(-48, Math.min(48, rotation.x));
        const damping = Math.pow(0.9, delta / 16);
        rotation.velocityX *= damping;
        rotation.velocityY *= damping;
        if (Math.abs(rotation.velocityX) < 0.002) rotation.velocityX = 0;
        if (Math.abs(rotation.velocityY) < 0.002) rotation.velocityY = 0;
      }

      updateGlobe();
      frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [reducedMotion, updateGlobe]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now(),
      mode: "pending",
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - pointer.startX;
    const deltaY = event.clientY - pointer.startY;
    if (pointer.mode === "pending") {
      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 6) return;
      if (Math.abs(deltaY) >= Math.abs(deltaX)) {
        pointer.mode = "scroll";
        return;
      }

      pointer.mode = "rotate";
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.classList.add("is-dragging");
    }

    if (pointer.mode !== "rotate") return;
    event.preventDefault();

    const now = performance.now();
    const elapsed = Math.max(8, now - pointer.lastTime);
    const movedX = event.clientX - pointer.lastX;
    const movedY = event.clientY - pointer.lastY;
    const rotation = rotationRef.current;
    rotation.y += movedX * 0.38;
    rotation.x = Math.max(-48, Math.min(48, rotation.x - movedY * 0.32));
    rotation.velocityY = Math.max(-0.4, Math.min(0.4, (movedX * 0.38) / elapsed));
    rotation.velocityX = Math.max(-0.3, Math.min(0.3, (-movedY * 0.32) / elapsed));
    pointer.lastX = event.clientX;
    pointer.lastY = event.clientY;
    pointer.lastTime = now;

    if (reducedMotion) updateGlobe();
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return;
    if (pointer.mode !== "rotate" || reducedMotion) {
      rotationRef.current.velocityX = 0;
      rotationRef.current.velocityY = 0;
    }
    pointerRef.current = null;
    event.currentTarget.classList.remove("is-dragging");
  };

  const handlePointerCancel = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerRef.current?.pointerId !== event.pointerId) return;
    pointerRef.current = null;
    rotationRef.current.velocityX = 0;
    rotationRef.current.velocityY = 0;
    event.currentTarget.classList.remove("is-dragging");
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const rotation = rotationRef.current;
    if (event.key === "ArrowLeft") rotation.y -= 12;
    else if (event.key === "ArrowRight") rotation.y += 12;
    else if (event.key === "ArrowUp") rotation.x = Math.max(-48, rotation.x - 12);
    else if (event.key === "ArrowDown") rotation.x = Math.min(48, rotation.x + 12);
    else return;

    event.preventDefault();
    if (reducedMotion) updateGlobe();
  };

  return (
    <div
      className={`skill-globe-stage ${reducedMotion ? "is-reduced-motion" : ""}`}
      role="group"
      aria-label="Interactive 3D globe of technology skills. Drag horizontally to rotate; use arrow keys when focused."
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onLostPointerCapture={handlePointerUp}
      onKeyDown={handleKeyDown}
    >
      <div className="skill-globe-rotator" ref={rotatorRef}>
        {particlePoints.map((point, index) => (
          <span
            key={`particle-${index}`}
            ref={(element) => {
              particleRefs.current[index] = element;
            }}
            className={`skill-globe-particle skill-globe-particle--${index % 4}`}
            style={{ transform: point.transform }}
            aria-hidden="true"
          >
            <span className="skill-globe-particle-dot" />
          </span>
        ))}
        {globeSkills.map((skill, index) => {
          const Icon = skill.icon;
          return (
            <span
              key={`${skill.id}-${index}`}
              ref={(element) => {
                itemRefs.current[index] = element;
              }}
              className="skill-globe-item"
              style={{ transform: iconPoints[index].transform }}
              title={skill.name}
              aria-hidden="true"
            >
              <span className="skill-globe-icon">
                {skill.kind === "svg" && skill.svgRaw ? (
                  <span
                    className="skill-globe-brand"
                    dangerouslySetInnerHTML={{ __html: skill.svgRaw }}
                  />
                ) : (
                  Icon && (
                    <Icon
                      className="skill-globe-concept"
                      strokeWidth={1.9}
                      style={{ color: skill.accent }}
                    />
                  )
                )}
              </span>
            </span>
          );
        })}
      </div>
      <span className="skill-globe-hint" aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
        DRAG TO ORBIT
      </span>
    </div>
  );
}
