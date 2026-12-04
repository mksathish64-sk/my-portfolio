import {
  Flame,
  Puzzle,
  RefreshCw,
  Timer,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Reveal, SectionHeading, Tag } from "./ui";
import SkillsGlobe from "./skills/SkillsGlobe";
import {
  SKILLS,
  SKILL_CATEGORIES,
  type SkillCategoryId,
} from "./skills/skillsData";

const CATEGORY_TITLES: Record<SkillCategoryId, string> = {
  programming: "Programming",
  web: "Frontend Development",
  backend: "Backend & Database",
  aiml: "AI / Machine Learning",
  "tools-cs": "Tools & Computer Science",
};

const SOFT: { label: string; icon: LucideIcon }[] = [
  { label: "Problem Solving", icon: Puzzle },
  { label: "Teamwork & Collaboration", icon: Users },
  { label: "Time Management", icon: Timer },
  { label: "Adaptability", icon: RefreshCw },
  { label: "Self-Motivation", icon: Flame },
];

export default function SkillsFactory() {
  return (
    <section
      id="skills"
      className="relative overflow-hidden py-14 md:py-16"
    >
      <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-volt-500/[0.05] blur-[140px]" />

      <div className="relative mx-auto max-w-7xl px-6">
        <SectionHeading
          index="02"
          kicker="TECHNOLOGY CONSTELLATION"
          title="The Skills"
          accent="Globe."
          blurb="A rotating map of the technologies I use, arranged around a shared engineering toolkit."
        />

        <div className="mb-1 flex flex-wrap items-center justify-center gap-3">
          <Tag tone="cool">
            {SKILLS.length} MODULES
          </Tag>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">
            Drag to explore · Arrow keys supported
          </span>
        </div>

        <SkillsGlobe skills={SKILLS} />

        <Reveal delay={0.05}>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {SKILL_CATEGORIES.map((category) => {
              const skills = SKILLS.filter(
                (skill) => skill.categoryId === category.id
              );
              const title = CATEGORY_TITLES[category.id];

              return (
                <article
                  key={category.id}
                  className={`rounded-2xl border p-4 ${
                    category.id === "programming"
                      ? "border-cyan-400/30 bg-gradient-to-br from-cyan-400/[0.08] to-ink-900/70 shadow-[0_12px_35px_-24px_rgba(34,211,238,0.5)]"
                      : "border-cyan-400/15 bg-ink-900/65"
                  }`}
                  aria-label={`${title}: ${skills.map((skill) => skill.name).join(", ")}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-cyan-200/85">
                      {category.bay}
                    </p>
                    <Tag tone="cool">
                      {String(skills.length).padStart(2, "0")}
                    </Tag>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-cyan-100 sm:text-xl">
                    {title}
                  </h3>
                  <p className="mt-1 min-h-8 text-[11px] leading-relaxed text-slate-400">
                    {category.subtitle}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {skills.map((skill) => (
                      <li
                        key={skill.id}
                        className="rounded-md border border-cyan-400/15 bg-cyan-400/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-200"
                      >
                        {skill.name}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-8 rounded-2xl border border-white/[0.07] bg-gradient-to-r from-white/[0.03] via-cyan-400/[0.04] to-white/[0.03] p-6">
            <p className="mb-4 text-center font-mono text-[10px] uppercase tracking-[0.35em] text-amber-300/80">
              Human Subroutines — Soft Skills
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              {SOFT.map((skill) => (
                <span
                  key={skill.label}
                  className="group flex items-center gap-2 rounded-full border border-white/10 bg-ink-900/60 px-4 py-2 text-[13px] font-medium text-slate-300 transition-all duration-300 hover:border-amber-400/40 hover:text-amber-100 hover:shadow-[0_0_22px_-6px_rgba(251,191,36,0.5)]"
                >
                  <skill.icon
                    size={14}
                    className="text-amberx transition-transform duration-300 group-hover:scale-110"
                  />
                  {skill.label}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
