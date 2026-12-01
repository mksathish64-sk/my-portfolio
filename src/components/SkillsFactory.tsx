import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Cpu,
  Flame,
  Puzzle,
  RefreshCw,
  Timer,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Reveal, SectionHeading, Tag } from "./ui";
import SkillCard from "./skills/SkillCard";
import {
  SKILLS,
  SKILL_CATEGORIES,
  type SkillCategory,
  type SkillCategoryId,
  type SkillItem,
} from "./skills/skillsData";
import { cn } from "../utils/cn";
import "./factory/factory.css";

const MAIN_CATEGORY_IDS: SkillCategoryId[] = [
  "programming",
  "web",
  "backend",
  "aiml",
];

const SOFT: { label: string; icon: LucideIcon }[] = [
  { label: "Problem Solving", icon: Puzzle },
  { label: "Teamwork & Collaboration", icon: Users },
  { label: "Time Management", icon: Timer },
  { label: "Adaptability", icon: RefreshCw },
  { label: "Self-Motivation", icon: Flame },
];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return reduced;
}

export default function SkillsFactory() {
  const sectionRef = useRef<HTMLElement>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<
    "all" | SkillCategoryId
  >("all");
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const clearLeaveTimer = useCallback(() => {
    if (leaveTimerRef.current !== null) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearLeaveTimer, [clearLeaveTimer]);

  const handleActivate = useCallback(
    (id: string) => {
      clearLeaveTimer();
      setActiveSkillId(id);
    },
    [clearLeaveTimer]
  );

  const handleDeactivate = useCallback(
    (id: string) => {
      clearLeaveTimer();
      // Small handoff window prevents active state flashing to STANDBY across card gaps
      leaveTimerRef.current = setTimeout(() => {
        setActiveSkillId((prev) => (prev === id ? null : prev));
        leaveTimerRef.current = null;
      }, 70);
    },
    [clearLeaveTimer]
  );

  const handleToggleTouch = useCallback(
    (id: string) => {
      clearLeaveTimer();
      setActiveSkillId((prev) => (prev === id ? null : id));
    },
    [clearLeaveTimer]
  );

  // Dismiss touch-activated particle canvas when tapping outside any skill card
  useEffect(() => {
    if (!activeSkillId) return;
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      const target = e.target as HTMLElement | null;
      if (!target?.closest("[data-skill-card]")) {
        clearLeaveTimer();
        setActiveSkillId(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [activeSkillId, clearLeaveTimer]);

  const activeSkill = useMemo(
    () => SKILLS.find((s) => s.id === activeSkillId) ?? null,
    [activeSkillId]
  );

  const skillsByCategory = useMemo(() => {
    const grouped: Record<SkillCategoryId, SkillItem[]> = {
      programming: [],
      web: [],
      backend: [],
      aiml: [],
      "tools-cs": [],
    };
    for (const skill of SKILLS) {
      grouped[skill.categoryId].push(skill);
    }
    return grouped;
  }, []);

  const mainCategories = useMemo(
    () =>
      SKILL_CATEGORIES.filter((cat) =>
        MAIN_CATEGORY_IDS.includes(cat.id)
      ).filter(
        (cat) => selectedCategory === "all" || selectedCategory === cat.id
      ),
    [selectedCategory]
  );

  const toolsCategory = useMemo(
    () => SKILL_CATEGORIES.find((cat) => cat.id === "tools-cs") ?? null,
    []
  );

  const showToolsStrip =
    selectedCategory === "all" || selectedCategory === "tools-cs";

  const renderMainCategoryContent = (cat: SkillCategory) => {
    const items = skillsByCategory[cat.id];

    if (cat.id === "programming") {
      const prominent = items.slice(0, 2); // Java, Python
      const foundation = items.slice(2); // JavaScript
      return (
        <div className="flex flex-1 flex-col gap-3.5">
          <div className="grid flex-1 grid-cols-2 gap-3.5">
            {prominent.map((skill, idx) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                index={idx}
                variant="hero"
                prominentBadge="CORE"
                isActive={activeSkillId === skill.id}
                reducedMotion={reducedMotion}
                onActivate={handleActivate}
                onDeactivate={handleDeactivate}
                onToggleTouch={handleToggleTouch}
              />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            {foundation.map((skill, idx) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                index={idx + 2}
                variant="trio"
                className={
                  foundation.length === 1
                    ? "col-span-2 mx-auto w-1/2"
                    : undefined
                }
                isActive={activeSkillId === skill.id}
                reducedMotion={reducedMotion}
                onActivate={handleActivate}
                onDeactivate={handleDeactivate}
                onToggleTouch={handleToggleTouch}
              />
            ))}
          </div>
        </div>
      );
    }

    if (cat.id === "backend") {
      return (
        <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-3.5">
          {items.map((skill, idx) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              index={idx + 8}
              variant="standard"
              className={idx === 2 ? "col-span-2" : undefined}
              isActive={activeSkillId === skill.id}
              reducedMotion={reducedMotion}
              onActivate={handleActivate}
              onDeactivate={handleDeactivate}
              onToggleTouch={handleToggleTouch}
            />
          ))}
        </div>
      );
    }

    return (
      <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-3.5">
        {items.map((skill, idx) => (
          <SkillCard
            key={skill.id}
            skill={skill}
            index={idx + (cat.id === "web" ? 5 : 11)}
            variant="standard"
            isActive={activeSkillId === skill.id}
            reducedMotion={reducedMotion}
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
            onToggleTouch={handleToggleTouch}
          />
        ))}
      </div>
    );
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative overflow-hidden py-28 md:py-36"
    >
      <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-volt-500/[0.05] blur-[140px]" />

      <div className="relative mx-auto max-w-7xl px-6">
        <SectionHeading
          index="02"
          kicker="PRODUCTION FLOOR"
          title="The Skills"
          accent="Factory."
          blurb="Four core engineering modules backed by a compact tools and CS fundamentals strip. Hover or tap any logo to disintegrate and reconstruct it."
        />

        {/* ------- dimension-locked telemetry + category filter bar ------- */}
        <div className="glass mb-8 flex flex-col gap-3 rounded-2xl p-4 xl:flex-row xl:items-center xl:justify-between xl:gap-6 xl:px-5">
          <div className="flex h-7 min-w-0 flex-1 items-center gap-3 overflow-hidden font-mono text-[10px] tracking-[0.2em]">
            <span className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 text-cyanx">
              <Cpu size={13} />
              {SKILLS.length} MODULES
            </span>
            <span className="flex min-w-0 items-center gap-2 text-slate-400">
              <span
                className={cn(
                  "h-1.5 w-1.5 shrink-0 rounded-full",
                  activeSkill
                    ? "anim-pulse-dot bg-emerald-400"
                    : "bg-amberx/80"
                )}
              />
              <span className="truncate whitespace-nowrap">
                {reducedMotion
                  ? "REDUCED MOTION MODE"
                  : activeSkill
                    ? `ONLINE: ${activeSkill.name.toUpperCase()} (${activeSkill.code})`
                    : "STANDBY — HOVER OR TAP A MODULE"}
              </span>
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex shrink-0 flex-wrap gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => {
                clearLeaveTimer();
                setSelectedCategory("all");
                setActiveSkillId(null);
              }}
              className={cn(
                "whitespace-nowrap rounded-lg border px-3 py-1.5 font-mono text-[10px] tracking-wider transition-colors duration-200",
                selectedCategory === "all"
                  ? "border-cyan-400/45 bg-cyan-400/15 text-cyan-100"
                  : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200"
              )}
            >
              All ({SKILLS.length})
            </button>
            {SKILL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.id}
                onClick={() => {
                  clearLeaveTimer();
                  setSelectedCategory(cat.id);
                  setActiveSkillId(null);
                }}
                className={cn(
                  "whitespace-nowrap rounded-lg border px-3 py-1.5 font-mono text-[10px] tracking-wider transition-colors duration-200",
                  selectedCategory === cat.id
                    ? "border-cyan-400/45 bg-cyan-400/15 text-cyan-100"
                    : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* ------- four main visual groups (balanced 2-column desktop grid) ------- */}
        {mainCategories.length > 0 && (
          <div
            className={cn(
              "grid grid-cols-1 gap-6",
              mainCategories.length > 1
                ? "lg:auto-rows-fr lg:grid-cols-2"
                : "mx-auto max-w-2xl"
            )}
          >
            {mainCategories.map((cat, bayIdx) => {
              const count = skillsByCategory[cat.id].length;
              return (
                <Reveal
                  key={cat.id}
                  delay={0.04 * bayIdx}
                  className="h-full"
                >
                  <div className="flex h-full flex-col rounded-3xl border border-white/[0.08] bg-ink-900/45 p-5 sm:p-6">
                    <div className="mb-5 flex items-end justify-between gap-3 border-b border-white/[0.06] pb-4">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyanx/80">
                          {cat.bay} {"//"} {cat.label}
                        </p>
                        <h3 className="mt-1 font-display text-xl font-bold text-slate-100">
                          {cat.label}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {cat.subtitle}
                        </p>
                      </div>
                      <Tag tone="dim" className="shrink-0">
                        {String(count).padStart(2, "0")} SKILLS
                      </Tag>
                    </div>

                    {renderMainCategoryContent(cat)}
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}

        {/* ------- compact secondary tools & CS strip (5 skills) ------- */}
        {showToolsStrip && toolsCategory && (
          <Reveal delay={0.08}>
            <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.015] p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-cyanx/75">
                    {toolsCategory.bay} {"//"} {toolsCategory.label}
                  </span>
                  <span className="text-xs text-slate-400">
                    {toolsCategory.subtitle}
                  </span>
                </div>
                <Tag tone="dim">
                  {String(skillsByCategory["tools-cs"].length).padStart(2, "0")}{" "}
                  SKILLS
                </Tag>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
                {skillsByCategory["tools-cs"].map((skill, idx) => (
                  <SkillCard
                    key={skill.id}
                    skill={skill}
                    index={idx + 16}
                    variant="compact"
                    className={cn(
                      idx === 3 && "sm:col-start-2 lg:col-start-auto",
                      idx === 4 &&
                        "col-span-2 mx-auto w-1/2 sm:col-span-1 sm:w-full sm:col-start-3 lg:col-start-auto"
                    )}
                    isActive={activeSkillId === skill.id}
                    reducedMotion={reducedMotion}
                    onActivate={handleActivate}
                    onDeactivate={handleDeactivate}
                    onToggleTouch={handleToggleTouch}
                  />
                ))}
              </div>
            </div>
          </Reveal>
        )}

        {/* ------- soft skills ------- */}
        <Reveal delay={0.1}>
          <div className="mt-8 rounded-2xl border border-white/[0.07] bg-gradient-to-r from-white/[0.03] via-cyan-400/[0.04] to-white/[0.03] p-6">
            <p className="mb-4 text-center font-mono text-[10px] uppercase tracking-[0.35em] text-amber-300/80">
              Human Subroutines — Soft Skills
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              {SOFT.map((sk) => (
                <span
                  key={sk.label}
                  className="group flex items-center gap-2 rounded-full border border-white/10 bg-ink-900/60 px-4 py-2 text-[13px] font-medium text-slate-300 transition-all duration-300 hover:border-amber-400/40 hover:text-amber-100 hover:shadow-[0_0_22px_-6px_rgba(251,191,36,0.5)]"
                >
                  <sk.icon
                    size={14}
                    className="text-amberx transition-transform duration-300 group-hover:scale-110"
                  />
                  {sk.label}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
