import {
  Blocks,
  BrainCircuit,
  Cpu,
  Database,
  Layers,
  Network,
  Webhook,
  type LucideIcon,
} from "lucide-react";

import javaSvg from "../../assets/skills/java.svg?raw";
import pythonSvg from "../../assets/skills/python.svg?raw";
import cSvg from "../../assets/skills/c.svg?raw";
import cppSvg from "../../assets/skills/cpp.svg?raw";
import javascriptSvg from "../../assets/skills/javascript.svg?raw";
import html5Svg from "../../assets/skills/html5.svg?raw";
import css3Svg from "../../assets/skills/css3.svg?raw";
import reactSvg from "../../assets/skills/react.svg?raw";
import tailwindcssSvg from "../../assets/skills/tailwindcss.svg?raw";
import supabaseSvg from "../../assets/skills/supabase.svg?raw";
import tensorflowSvg from "../../assets/skills/tensorflow.svg?raw";
import gitSvg from "../../assets/skills/git.svg?raw";
import githubSvg from "../../assets/skills/github.svg?raw";
import dockerSvg from "../../assets/skills/docker.svg?raw";
import cloudflareSvg from "../../assets/skills/cloudflare.svg?raw";

export type SkillCategoryId =
  | "programming"
  | "web"
  | "backend"
  | "aiml"
  | "tools-cs";

export interface SkillCategory {
  id: SkillCategoryId;
  bay: string;
  label: string;
  subtitle: string;
}

export interface SkillItem {
  id: string;
  code: string;
  name: string;
  categoryId: SkillCategoryId;
  categoryLabel: string;
  accent: string;
  kind: "svg" | "lucide";
  svgRaw?: string;
  icon?: LucideIcon;
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "programming",
    bay: "BAY 01",
    label: "Programming",
    subtitle: "Core languages & memory-to-script foundations",
  },
  {
    id: "web",
    bay: "BAY 02",
    label: "Web Development",
    subtitle: "Semantic interfaces, styling & component architecture",
  },
  {
    id: "backend",
    bay: "BAY 03",
    label: "Backend & Database",
    subtitle: "APIs, persistence & relational data modeling",
  },
  {
    id: "aiml",
    bay: "BAY 04",
    label: "AI / ML",
    subtitle: "Model training, neural networks & visual inference",
  },
  {
    id: "tools-cs",
    bay: "BAY 05",
    label: "Tools & Computer Science",
    subtitle: "Version control, containers, edge & CS fundamentals",
  },
];

export const SKILLS: SkillItem[] = [
  // 1. Programming (5)
  {
    id: "java",
    code: "MOD-01",
    name: "Java",
    categoryId: "programming",
    categoryLabel: "Programming",
    accent: "#fb923c",
    kind: "svg",
    svgRaw: javaSvg,
  },
  {
    id: "python",
    code: "MOD-02",
    name: "Python",
    categoryId: "programming",
    categoryLabel: "Programming",
    accent: "#38bdf8",
    kind: "svg",
    svgRaw: pythonSvg,
  },
  {
    id: "c",
    code: "MOD-03",
    name: "C",
    categoryId: "programming",
    categoryLabel: "Programming",
    accent: "#94a3b8",
    kind: "svg",
    svgRaw: cSvg,
  },
  {
    id: "cpp",
    code: "MOD-04",
    name: "C++",
    categoryId: "programming",
    categoryLabel: "Programming",
    accent: "#60a5fa",
    kind: "svg",
    svgRaw: cppSvg,
  },
  {
    id: "javascript",
    code: "MOD-05",
    name: "JavaScript",
    categoryId: "programming",
    categoryLabel: "Programming",
    accent: "#fbbf24",
    kind: "svg",
    svgRaw: javascriptSvg,
  },

  // 2. Web Development (4)
  {
    id: "html5",
    code: "MOD-06",
    name: "HTML5",
    categoryId: "web",
    categoryLabel: "Web Development",
    accent: "#fb923c",
    kind: "svg",
    svgRaw: html5Svg,
  },
  {
    id: "css3",
    code: "MOD-07",
    name: "CSS3",
    categoryId: "web",
    categoryLabel: "Web Development",
    accent: "#38bdf8",
    kind: "svg",
    svgRaw: css3Svg,
  },
  {
    id: "react",
    code: "MOD-08",
    name: "React",
    categoryId: "web",
    categoryLabel: "Web Development",
    accent: "#22d3ee",
    kind: "svg",
    svgRaw: reactSvg,
  },
  {
    id: "tailwindcss",
    code: "MOD-09",
    name: "Tailwind CSS",
    categoryId: "web",
    categoryLabel: "Web Development",
    accent: "#38bdf8",
    kind: "svg",
    svgRaw: tailwindcssSvg,
  },

  // 3. Backend & Database (3)
  {
    id: "rest-api",
    code: "MOD-10",
    name: "REST API",
    categoryId: "backend",
    categoryLabel: "Backend & Database",
    accent: "#22d3ee",
    kind: "lucide",
    icon: Webhook,
  },
  {
    id: "supabase",
    code: "MOD-11",
    name: "Supabase",
    categoryId: "backend",
    categoryLabel: "Backend & Database",
    accent: "#34d399",
    kind: "svg",
    svgRaw: supabaseSvg,
  },
  {
    id: "sql",
    code: "MOD-12",
    name: "SQL",
    categoryId: "backend",
    categoryLabel: "Backend & Database",
    accent: "#7dd3fc",
    kind: "lucide",
    icon: Database,
  },

  // 4. AI / ML (4)
  {
    id: "machine-learning",
    code: "MOD-13",
    name: "Machine Learning",
    categoryId: "aiml",
    categoryLabel: "AI / ML",
    accent: "#fbbf24",
    kind: "lucide",
    icon: Cpu,
  },
  {
    id: "deep-learning",
    code: "MOD-14",
    name: "Deep Learning",
    categoryId: "aiml",
    categoryLabel: "AI / ML",
    accent: "#22d3ee",
    kind: "lucide",
    icon: BrainCircuit,
  },
  {
    id: "cnn",
    code: "MOD-15",
    name: "CNN",
    categoryId: "aiml",
    categoryLabel: "AI / ML",
    accent: "#38bdf8",
    kind: "lucide",
    icon: Layers,
  },
  {
    id: "tensorflow",
    code: "MOD-16",
    name: "TensorFlow",
    categoryId: "aiml",
    categoryLabel: "AI / ML",
    accent: "#fb923c",
    kind: "svg",
    svgRaw: tensorflowSvg,
  },

  // 5. Tools & Computer Science (6)
  {
    id: "git",
    code: "MOD-17",
    name: "Git",
    categoryId: "tools-cs",
    categoryLabel: "Tools & Computer Science",
    accent: "#fb923c",
    kind: "svg",
    svgRaw: gitSvg,
  },
  {
    id: "github",
    code: "MOD-18",
    name: "GitHub",
    categoryId: "tools-cs",
    categoryLabel: "Tools & Computer Science",
    accent: "#e2e8f0",
    kind: "svg",
    svgRaw: githubSvg,
  },
  {
    id: "docker",
    code: "MOD-19",
    name: "Docker",
    categoryId: "tools-cs",
    categoryLabel: "Tools & Computer Science",
    accent: "#38bdf8",
    kind: "svg",
    svgRaw: dockerSvg,
  },
  {
    id: "cloudflare",
    code: "MOD-20",
    name: "Cloudflare",
    categoryId: "tools-cs",
    categoryLabel: "Tools & Computer Science",
    accent: "#fb923c",
    kind: "svg",
    svgRaw: cloudflareSvg,
  },
  {
    id: "dsa",
    code: "MOD-21",
    name: "DSA",
    categoryId: "tools-cs",
    categoryLabel: "Tools & Computer Science",
    accent: "#22d3ee",
    kind: "lucide",
    icon: Network,
  },
  {
    id: "oop",
    code: "MOD-22",
    name: "OOP",
    categoryId: "tools-cs",
    categoryLabel: "Tools & Computer Science",
    accent: "#fbbf24",
    kind: "lucide",
    icon: Blocks,
  },
];

