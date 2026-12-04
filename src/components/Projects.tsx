import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Eye, X } from "lucide-react";
import { SectionHeading, Tag } from "./ui";
import "./projects.css";

type Project = {
  id: string;
  title: string;
  category: string;
  cover: string;
  screenshot: string;
  shortDescription: string;
  details: string[];
  stack: string[];
  features: string[];
  architecture?: string[];
  liveUrl: string;
  githubUrl: string;
};

const PROJECTS: Project[] = [
  {
    id: "neural-playground",
    title: "Neural Network Playground",
    category: "AI / Machine Learning",
    cover: "/images/projects/covers/neural-playground-cover.png",
    screenshot: "/images/projects/screenshots/neural-playground.png",
    shortDescription:
      "An interactive learning platform designed to make neural network concepts easier to explore through visual experimentation.",
    details: [
      "Neural Network Playground is an interactive web-based learning tool that helps users explore and understand neural network concepts.",
      "It provides a visual environment for experimenting with neural networks and understanding how information flows through a network. The project aims to make machine learning concepts more approachable through practical interaction and visualization.",
    ],
    stack: [],
    features: [
      "Interactive environment for exploring neural network concepts.",
      "Visualizes how information flows through a network.",
      "Supports practical experimentation as a learning experience.",
    ],
    liveUrl: "",
    githubUrl: "https://github.com/mksathish64-sk/neural-playground",
  },
  {
    id: "fruit-cnn",
    title: "Fruit Vision – Fruit CNN Classifier",
    category: "AI / Deep Learning / Computer Vision",
    cover: "/images/projects/covers/fruit-cnn-cover.png",
    screenshot: "/images/projects/screenshots/fruit-cnn.png",
    shortDescription:
      "An image classification system that uses a Convolutional Neural Network to identify apples, mangoes and oranges.",
    details: [
      "Fruit Vision is a deep learning-based fruit image classification system that identifies Apple, Mango and Orange images using a trained Convolutional Neural Network.",
      "The application includes a trained CNN model, a FastAPI backend, a web frontend and an interactive CNN visualization that demonstrates how an input image passes through the major stages of a convolutional neural network.",
      "The application processes an uploaded image through convolution, ReLU activation, max pooling, flattening, dense layers and softmax classification. It then displays the predicted fruit, confidence and probability values for all three supported classes.",
    ],
    stack: ["Python", "TensorFlow", "CNN", "FastAPI", "HTML", "CSS", "JavaScript"],
    features: [
      "Upload a fruit image for classification.",
      "Predict Apple, Mango or Orange.",
      "Display prediction confidence and class probabilities.",
      "Visualize the major stages of CNN processing.",
    ],
    architecture: [
      "Input: 100 × 100 × 3",
      "Conv2D: 32 filters",
      "Max Pooling: 2 × 2",
      "Conv2D: 64 filters",
      "Max Pooling: 2 × 2",
      "Conv2D: 128 filters",
      "Max Pooling: 2 × 2",
      "Flatten",
      "Dense: 128 neurons",
      "Dropout: 0.5",
      "Softmax: 3 output classes",
    ],
    liveUrl: "",
    githubUrl: "https://github.com/mksathish64-sk/Fruit-classifier-CNN",
  },
  {
    id: "trust-website",
    title: "Trust Website",
    category: "Full-Stack Web Development",
    cover: "/images/projects/covers/trust-website-cover.png",
    screenshot: "/images/projects/screenshots/trust-website.png",
    shortDescription:
      "A full-stack NGO management website featuring public information pages and an administrative dashboard for managing trust activities.",
    details: [
      "Trust Website is a complete website developed for managing trust and NGO activities. It provides public-facing pages where visitors can explore information about the organization, its programs, gallery and announcements, along with a contact form integrated with Telegram.",
      "The project also includes a secure administrative panel that allows authorized administrators to manage the website's content and activities.",
      "Administrators can perform CRUD operations on programs, upload and manage gallery images, publish announcements and events, view contact enquiries and upload PDF reports.",
    ],
    stack: [
      "HTML5",
      "CSS3",
      "Vanilla JavaScript",
      "Node.js",
      "Express.js",
      "MySQL",
      "Multer",
      "Helmet",
      "bcryptjs",
      "express-session",
      "Telegram Bot API",
    ],
    features: [
      "Public homepage with sliders and animations.",
      "About Trust page, programs listing and image gallery.",
      "Contact form with Telegram integration.",
      "Secure admin-only login.",
      "Program management with CRUD operations.",
      "Gallery image upload and management.",
      "Announcement and event publishing.",
      "Contact enquiry management.",
      "PDF report uploads.",
    ],
    liveUrl: "",
    githubUrl: "https://github.com/mksathish64-sk/Trust-website",
  },
  {
    id: "first-api",
    title: "First API – Todo List API",
    category: "Backend Development / API Development",
    cover: "/images/projects/covers/first-api-cover.png",
    screenshot: "/images/projects/screenshots/first-api.png",
    shortDescription:
      "A Python REST API built with FastAPI that supports creating, retrieving, updating and deleting Todo items.",
    details: [
      "Todo List API is a beginner backend development project built using Python and FastAPI. It demonstrates how RESTful API endpoints can be designed to manage Todo items through HTTP requests and JSON responses.",
      "Each Todo item contains a title, description and completion status. The API supports creating new Todo items, retrieving all existing Todo items, retrieving a specific item by its ID, updating an item and deleting an item.",
      "Pydantic models are used for request and response data validation. The current implementation stores Todo items in an in-memory Python dictionary and handles duplicate IDs and requests for unavailable items with appropriate HTTP errors.",
      "This project demonstrates the fundamentals of REST API development, HTTP methods, endpoint design, request validation and backend data handling.",
    ],
    stack: ["Python", "FastAPI", "Pydantic"],
    features: [
      "Create Todo items using POST.",
      "Retrieve all Todo items using GET.",
      "Retrieve an individual Todo item by ID.",
      "Update existing Todo items using PUT.",
      "Delete Todo items using DELETE.",
      "Validate request data using Pydantic.",
      "Handle duplicate IDs and missing Todo items.",
      "Store current data in an in-memory Python dictionary.",
    ],
    liveUrl: "",
    githubUrl: "https://github.com/mksathish64-sk/TodoListAPI",
  },
  {
    id: "docker-hangman",
    title: "Docker Project – Hangman Game",
    category: "Python / Docker / Containerization",
    cover: "/images/projects/covers/docker-project-cover.png",
    screenshot: "/images/projects/screenshots/docker-project.png",
    shortDescription:
      "A Python-based Hangman word-guessing game packaged into a Docker image and published to Docker Hub.",
    details: [
      "This project is a simple Hangman word-guessing game developed using Python and containerized using Docker.",
      "The primary purpose of the project was to understand the fundamentals of Docker and containerization by taking a Python application, writing a Dockerfile, building a Docker image, running the application inside a container and publishing the image to Docker Hub.",
      "The application can be executed locally using Python or launched directly through its published Docker image: mksathish64/hangman-game:v1.",
    ],
    stack: ["Python", "Docker", "Dockerfile", "Docker Hub"],
    features: [
      "Python-based Hangman game.",
      "Writing a Dockerfile and building Docker images.",
      "Running containers and containerizing a Python application.",
      "Publishing the Docker image to Docker Hub.",
    ],
    liveUrl: "",
    githubUrl: "https://github.com/mksathish64-sk/First-Docker-Image",
  },
  {
    id: "javafx-browser",
    title: "JavaFX Desktop Application – Simple Web Browser",
    category: "Java / Desktop Application Development",
    cover: "/images/projects/covers/javafx-app-cover.png",
    screenshot: "/images/projects/screenshots/javafx-app.png",
    shortDescription:
      "A lightweight desktop web browser built with JavaFX, featuring essential browser navigation controls.",
    details: [
      "Simple Web Browser is a desktop application developed using JavaFX. It provides a basic browser experience through a graphical interface with an address bar and essential navigation controls.",
      "Users can enter website addresses and navigate through web pages using the Back, Forward and Refresh controls. A Home button is also provided to open Google.",
      "The project demonstrates Java desktop GUI development and the integration of browser navigation functionality within a JavaFX application.",
    ],
    stack: ["Java", "JavaFX", "JavaFX SDK", "JDK"],
    features: [
      "Address bar for entering website URLs.",
      "Back navigation.",
      "Forward navigation.",
      "Refresh functionality.",
      "Home button that opens Google.",
    ],
    liveUrl: "",
    githubUrl: "https://github.com/mksathish64-sk/JavaFx-DesktopApplication",
  },
];

type RevealPosition = {
  x: number;
  y: number;
  vx: number;
  vy: number;
};

function createLiquidPath(
  position: RevealPosition,
  phase: number,
  reducedMotion: boolean,
  width: number,
  height: number,
  revealProgress: number
) {
  const { x, y, vx, vy } = position;
  const speed = Math.min(Math.hypot(vx, vy) / 1.8, 1);
  const direction = Math.atan2(vy, vx);
  const progress = Math.max(0, Math.min(1, revealProgress));
  const radius = Math.min(70, width * 0.38, height * 0.52) * progress;
  const stretch = reducedMotion ? 0 : Math.min(speed * 4, 4) * progress;
  const points = Array.from({ length: 32 }, (_, index) => {
    const angle = (index / 32) * Math.PI * 2;
    const organic = reducedMotion
      ? 0.025 * Math.sin(angle * 3)
      : 0.055 * Math.sin(angle * 3 + phase) +
        0.032 * Math.sin(angle * 5 - phase * 0.78) +
        0.018 * Math.cos(angle * 2 + phase * 1.25) +
        Math.min(speed * 0.025, 0.025) * Math.cos(angle - direction);
    const directionalStretch = stretch * Math.max(0, Math.cos(angle - direction));
    const radiusAtAngle = Math.max(0, radius * (1 + organic) + directionalStretch);
    return {
      x: x + Math.cos(angle) * radiusAtAngle,
      y: y + Math.sin(angle) * radiusAtAngle,
    };
  });

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let index = 0; index < points.length; index += 1) {
    const previous = points[(index - 1 + points.length) % points.length];
    const start = points[index];
    const end = points[(index + 1) % points.length];
    const next = points[(index + 2) % points.length];
    const controlOne = {
      x: start.x + (end.x - previous.x) / 6,
      y: start.y + (end.y - previous.y) / 6,
    };
    const controlTwo = {
      x: end.x - (next.x - start.x) / 6,
      y: end.y - (next.y - start.y) / 6,
    };
    path += ` C ${controlOne.x.toFixed(1)} ${controlOne.y.toFixed(1)}, ${controlTwo.x.toFixed(1)} ${controlTwo.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  }
  return `${path} Z`;
}

function getRevealPosition(
  event: ReactPointerEvent<HTMLDivElement>,
  element: HTMLDivElement
) {
  const bounds = element.getBoundingClientRect();
  return {
    x: event.clientX - bounds.left,
    y: event.clientY - bounds.top,
  };
}

function ProjectCard({
  project,
  index,
  isActive,
  onOpen,
  onActivate,
  suppressClickRef,
}: {
  project: Project;
  index: number;
  isActive: boolean;
  onOpen: (project: Project) => void;
  onActivate: (index: number) => void;
  suppressClickRef: { current: boolean };
}) {
  const [pointerReveal, setPointerReveal] = useState(false);
  const [touchReveal, setTouchReveal] = useState(false);
  const reducedMotion = useReducedMotion();
  const revealPathRef = useRef<SVGPathElement>(null);
  const screenshotImageRef = useRef<HTMLImageElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const maskRef = useRef<SVGMaskElement>(null);
  const sizeRef = useRef({ width: 400, height: 225 });
  const frameRef = useRef<number | null>(null);
  const targetRef = useRef<RevealPosition | null>(null);
  const currentRef = useRef<RevealPosition>({ x: 0, y: 0, vx: 0, vy: 0 });
  const pointerInsideRef = useRef(false);
  const revealProgressRef = useRef(0);
  const revealPhaseRef = useRef(0);
  const lastAnimationTimeRef = useRef<number | null>(null);
  const lastPointerRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const animateRef = useRef<FrameRequestCallback>(() => {});
  const maskId = `pj-liquid-mask-${project.id}`;
  const filterId = `pj-liquid-filter-${project.id}`;

  const updateRevealSize = (element: HTMLDivElement) => {
    const bounds = element.getBoundingClientRect();
    sizeRef.current = { width: bounds.width, height: bounds.height };
    svgRef.current?.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
    maskRef.current?.setAttribute("width", String(bounds.width));
    maskRef.current?.setAttribute("height", String(bounds.height));
  };

  const updateRevealShape = (
    position: RevealPosition,
    phase: number,
    useReducedMotion: boolean,
    revealProgress: number
  ) => {
    const path = createLiquidPath(
      position,
      phase,
      useReducedMotion,
      sizeRef.current.width,
      sizeRef.current.height,
      revealProgress
    );
    revealPathRef.current?.setAttribute("d", path);
    const clipPath = `path("${path}")`;
    screenshotImageRef.current?.style.setProperty("clip-path", clipPath);
    screenshotImageRef.current?.style.setProperty("-webkit-clip-path", clipPath);
    screenshotImageRef.current?.style.setProperty("--pj-liquid-x", `${position.x}px`);
    screenshotImageRef.current?.style.setProperty("--pj-liquid-y", `${position.y}px`);
  };

  animateRef.current = (time) => {
    frameRef.current = null;
    if (!revealPathRef.current) return;

    const current = currentRef.current;
    const target = targetRef.current;
    if (target) {
      current.x += (target.x - current.x) * 0.42;
      current.y += (target.y - current.y) * 0.42;
      current.vx += (target.vx - current.vx) * 0.2;
      current.vy += (target.vy - current.vy) * 0.2;
      target.vx *= 0.78;
      target.vy *= 0.78;
    } else {
      current.vx *= 0.78;
      current.vy *= 0.78;
    }

    if (reducedMotion) {
      const progress = pointerInsideRef.current ? 1 : 0;
      revealProgressRef.current = progress;
      updateRevealShape(current, 0, true, progress);
      if (!pointerInsideRef.current) setPointerReveal(false);
      return;
    }

    if (pointerInsideRef.current) {
      if (lastAnimationTimeRef.current !== null) {
        const elapsed = Math.min(
          Math.max(time - lastAnimationTimeRef.current, 0),
          32
        );
        revealPhaseRef.current += elapsed * 0.00075;
      }
      lastAnimationTimeRef.current = time;
    } else {
      lastAnimationTimeRef.current = null;
    }

    if (pointerInsideRef.current) {
      revealProgressRef.current += (1 - revealProgressRef.current) * 0.11;
    } else {
      revealProgressRef.current *= 0.88;
    }

    updateRevealShape(current, revealPhaseRef.current, false, revealProgressRef.current);

    const changingReveal = pointerInsideRef.current
      ? revealProgressRef.current < 0.995
      : revealProgressRef.current > 0.02;

    if (pointerInsideRef.current || changingReveal) {
      frameRef.current = requestAnimationFrame(animateRef.current);
    } else {
      revealProgressRef.current = 0;
      lastAnimationTimeRef.current = null;
      setPointerReveal(false);
    }
  };

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    },
    []
  );

  useEffect(() => {
    if (isActive) return;
    pointerInsideRef.current = false;
    revealProgressRef.current = 0;
    lastAnimationTimeRef.current = null;
    setPointerReveal(false);
    setTouchReveal(false);
    targetRef.current = null;
    lastPointerRef.current = null;
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, [isActive]);

  const handlePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isActive || event.pointerType === "touch") return;
    updateRevealSize(event.currentTarget);
    const point = getRevealPosition(event, event.currentTarget);
    const now = performance.now();
    pointerInsideRef.current = true;
    targetRef.current = { ...point, vx: 0, vy: 0 };
    currentRef.current = { ...point, vx: 0, vy: 0 };
    lastPointerRef.current = { ...point, time: now };
    revealPhaseRef.current = 0;
    lastAnimationTimeRef.current = null;
    revealProgressRef.current = reducedMotion ? 1 : 0.05;
    updateRevealShape(
      currentRef.current,
      0,
      Boolean(reducedMotion),
      revealProgressRef.current
    );
    setPointerReveal(true);
    if (!reducedMotion && frameRef.current === null) {
      frameRef.current = requestAnimationFrame(animateRef.current);
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isActive || event.pointerType === "touch") return;
    updateRevealSize(event.currentTarget);
    const point = getRevealPosition(event, event.currentTarget);
    const now = performance.now();
    const previous = lastPointerRef.current;
    const elapsed = Math.max(now - (previous?.time ?? now), 8);
    if (previous && !reducedMotion) {
      revealPhaseRef.current += Math.hypot(
        point.x - previous.x,
        point.y - previous.y
      ) * 0.012;
    }
    const velocity = {
      vx: Math.max(-2, Math.min(2, (point.x - (previous?.x ?? point.x)) / elapsed)),
      vy: Math.max(-2, Math.min(2, (point.y - (previous?.y ?? point.y)) / elapsed)),
    };
    const target = { ...point, ...velocity };
    targetRef.current = target;
    lastPointerRef.current = { ...point, time: now };

    if (reducedMotion) {
      currentRef.current = target;
      revealProgressRef.current = 1;
      updateRevealShape(target, 0, true, 1);
      return;
    }

    if (frameRef.current === null) {
      frameRef.current = requestAnimationFrame(animateRef.current);
    }
  };

  const handlePointerLeave = () => {
    pointerInsideRef.current = false;
    targetRef.current = null;
    lastPointerRef.current = null;
    if (reducedMotion) {
      revealProgressRef.current = 0;
      setPointerReveal(false);
    }
    if (frameRef.current !== null) {
      if (reducedMotion) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    } else if (!reducedMotion && revealProgressRef.current > 0) {
      frameRef.current = requestAnimationFrame(animateRef.current);
    }
  };

  const revealed = pointerReveal || touchReveal;

  return (
      <article
        className={`pj-card group flex h-full cursor-grab flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-ink-800/70 to-ink-900/60 transition-all duration-300 ${isActive ? "border-cyan-400/25 shadow-[0_24px_70px_-35px_rgba(34,211,238,0.32)]" : "hover:border-cyan-400/30"}`}
        onClick={(event) => {
          if (suppressClickRef.current) {
            event.preventDefault();
            return;
          }
          if (isActive) onOpen(project);
          else onActivate(index);
        }}
      >
        <div
          className={`pj-project-image relative aspect-video overflow-hidden bg-ink-950 ${pointerReveal ? "is-pointer-revealing" : ""} ${touchReveal ? "is-touch-revealed" : ""}`}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <img
            src={project.cover}
            draggable={false}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <img
            ref={screenshotImageRef}
            src={project.screenshot}
            draggable={false}
            alt={`${project.title} project screenshot`}
            aria-hidden={!revealed}
            loading="lazy"
            decoding="async"
            className="pj-screenshot absolute inset-0 h-full w-full object-cover"
            style={{
              WebkitMaskImage: `url("#${maskId}")`,
              maskImage: `url("#${maskId}")`,
            }}
          />
          {isActive && (
            <svg
              ref={svgRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 400 225"
              preserveAspectRatio="none"
            >
              <defs>
                <filter
                  id={filterId}
                  x="-100"
                  y="-100"
                  width="800"
                  height="650"
                  filterUnits="userSpaceOnUse"
                >
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.024 0.032"
                    numOctaves="2"
                    seed="7"
                    result="liquid-noise"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="liquid-noise"
                    scale="9"
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="distorted-edge"
                  />
                  <feGaussianBlur in="distorted-edge" stdDeviation="0.8" />
                </filter>
                <mask
                  ref={maskRef}
                  id={maskId}
                  x="0"
                  y="0"
                  width="400"
                  height="225"
                  maskUnits="userSpaceOnUse"
                >
                  <path
                    ref={revealPathRef}
                    fill="white"
                    filter={`url("#${filterId}")`}
                  />
                </mask>
              </defs>
            </svg>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/75 via-transparent to-ink-950/10" />
          <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-ink-950/70 px-3 py-1 font-mono text-[9px] tracking-[0.2em] text-slate-300 backdrop-blur">
            {String(index + 1).padStart(2, "0")} / 06
          </span>
          {isActive && <button
            type="button"
            aria-pressed={touchReveal}
            aria-label={touchReveal ? `Show cover for ${project.title}` : `Reveal screenshot for ${project.title}`}
            onClick={(event) => {
              event.stopPropagation();
              setTouchReveal((current) => !current);
            }}
            className="pj-screenshot-toggle absolute bottom-3 right-3 inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-ink-950/75 px-3 font-mono text-[9px] tracking-wider text-slate-200 backdrop-blur transition-colors hover:border-cyan-300/50 hover:text-cyan-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            <Eye size={13} aria-hidden="true" />
            {touchReveal ? "COVER" : "SCREENSHOT"}
          </button>}
        </div>

        <div className="pj-card-content flex flex-1 flex-col p-3 sm:p-6">
          <p className="mb-1 font-mono text-[8px] uppercase tracking-[0.18em] text-amber-300/80 sm:mb-2 sm:text-[9px] sm:tracking-[0.23em]">
            {project.category}
          </p>
          <h3 className="font-display text-base font-semibold leading-snug text-slate-100 sm:text-xl">
            {project.title}
          </h3>
          <p className="pj-card-description mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400 sm:mt-3 sm:line-clamp-3 sm:text-sm">
            {project.shortDescription}
          </p>
          {project.stack.length > 0 && (
            <div className="pj-card-tech mt-auto flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-3 sm:gap-2 sm:pt-4">
              {project.stack.slice(0, 5).map((technology) => (
                <Tag key={technology} tone="cool">{technology}</Tag>
              ))}
            </div>
          )}
          {isActive && <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(project);
            }}
            className={`inline-flex w-fit items-center gap-2 font-mono text-[10px] tracking-widest text-cyan-200/80 transition-colors hover:text-cyan-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 ${project.stack.length > 0 ? "mt-3 sm:mt-5" : "mt-auto border-t border-white/[0.06] pt-2 sm:pt-4"}`}
          >
            PROJECT DETAILS <ArrowUpRight size={13} aria-hidden="true" />
          </button>}
        </div>
      </article>
  );
}

function ProjectLink({ label, url }: { label: string; url: string }) {
  return (
    <div className="flex min-h-[92px] flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
      <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">
        {label}
      </span>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 break-all text-sm font-medium text-cyan-200 transition-colors hover:text-cyan-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
        >
          {label === "GitHub Repository" ? "Open GitHub Repository" : "Open Live Demo"}
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      ) : (
        <span className="text-sm text-slate-400">
          {label.startsWith("Live") ? "Live Demo – URL to be added" : "GitHub – URL to be added"}
        </span>
      )}
    </div>
  );
}

function ProjectDetails({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[90] grid place-items-center bg-ink-950/80 p-3 backdrop-blur-sm sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        aria-describedby="project-modal-description"
        tabIndex={-1}
        initial={{ opacity: 0, y: reducedMotion ? 0 : 16, scale: reducedMotion ? 1 : 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: reducedMotion ? 0 : 10, scale: reducedMotion ? 1 : 0.99 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.24, ease: "easeOut" }}
        className="pj-modal-panel relative w-full max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-ink-900 shadow-[0_30px_120px_-30px_rgba(0,0,0,0.85)] outline-none"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-5 border-b border-white/[0.07] bg-ink-900/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.24em] text-amber-300/80">
              {project.category}
            </p>
            <h2 id="project-modal-title" className="font-display text-xl font-semibold text-slate-100 sm:text-2xl">
              {project.title}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-cyan-300/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-7 p-5 sm:p-7">
          <div className="aspect-video overflow-hidden rounded-xl border border-white/[0.08] bg-ink-950">
            <img
              src={project.screenshot}
              alt={`${project.title} project screenshot`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>

          <section>
            <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/80">
              About this project
            </h3>
            <div id="project-modal-description" className="space-y-3 text-sm leading-relaxed text-slate-300">
              {project.details.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/80">
              Technologies used
            </h3>
            {project.stack.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {project.stack.map((technology) => (
                  <Tag key={technology} tone="cool">{technology}</Tag>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400">Technology details are not specified in the available project information.</p>
            )}
          </section>

          <section>
            <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/80">
              Key features
            </h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {project.features.map((feature) => (
                <li
                  key={feature}
                  className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-3 text-sm leading-relaxed text-slate-300"
                >
                  {feature}
                </li>
              ))}
            </ul>
          </section>

          {project.architecture && (
            <section>
              <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/80">
                CNN architecture
              </h3>
              <ol className="grid gap-2 sm:grid-cols-2">
                {project.architecture.map((layer, index) => (
                  <li
                      key={`${index}-${layer}`}
                    className="flex items-center gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-sm text-slate-300"
                  >
                    <span className="font-mono text-[10px] text-amber-300/80">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {layer}
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section>
            <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/80">
              Project links
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <ProjectLink label="Live Website / Live Demo" url={project.liveUrl} />
              <ProjectLink label="GitHub Repository" url={project.githubUrl} />
            </div>
          </section>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Projects() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const reducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    pointerType: string;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const settleTouchRef = useRef(false);
  const suppressClickRef = useRef(false);
  const clickResetTimerRef = useRef<number | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const closeProject = useCallback(() => setActiveProject(null), []);

  const navigate = useCallback((direction: number) => {
    setActiveIndex((current) => (
      current + direction + PROJECTS.length
    ) % PROJECTS.length);
  }, []);

  useLayoutEffect(() => {
    if (!settleTouchRef.current) return;
    settleTouchRef.current = false;

    const stage = stageRef.current;
    if (!stage) return;
    stage.classList.remove("is-dragging");
    stage.style.setProperty("--pj-drag-x", "0px");
  }, [activeIndex]);

  const handlePointerDown = useCallback((event: PointerEvent) => {
    if (event.button !== 0 || (event.target instanceof Element && event.target.closest("button, a"))) {
      return;
    }

    dragCleanupRef.current?.();
    dragRef.current = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };

    const stage = stageRef.current;
    if (!stage) return;

    const handleMove = (pointerEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || pointerEvent.pointerId !== drag.pointerId) return;

      const deltaX = pointerEvent.clientX - drag.startX;
      const deltaY = pointerEvent.clientY - drag.startY;
      if (!drag.moved && Math.abs(deltaX) > 8 && Math.abs(deltaX) > Math.abs(deltaY)) {
        drag.moved = true;
        stage.classList.add("is-dragging");
      }

      if (!drag.moved) return;
      pointerEvent.preventDefault();
      stage.style.setProperty("--pj-drag-x", `${Math.max(-180, Math.min(180, deltaX))}px`);
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
      if (dragCleanupRef.current === cleanup) dragCleanupRef.current = null;
    };

    const handleUp = (pointerEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || pointerEvent.pointerId !== drag.pointerId) return;
      const deltaX = pointerEvent.clientX - drag.startX;
      const shouldNavigate = drag.moved
        && Math.abs(deltaX) >= Math.max(48, stage.clientWidth * 0.055);

      const suppressClick = () => {
        suppressClickRef.current = true;
        if (clickResetTimerRef.current !== null) {
          window.clearTimeout(clickResetTimerRef.current);
        }
        clickResetTimerRef.current = window.setTimeout(() => {
          suppressClickRef.current = false;
          clickResetTimerRef.current = null;
        }, 100);
      };

      dragRef.current = null;
      cleanup();

      if (drag.pointerType === "touch" && shouldNavigate) {
        suppressClick();
        settleTouchRef.current = true;
        navigate(deltaX < 0 ? 1 : -1);
        return;
      }

      stage.classList.remove("is-dragging");
      stage.style.setProperty("--pj-drag-x", "0px");

      if (!drag.moved) return;
      suppressClick();

      if (!shouldNavigate) return;
      navigate(deltaX < 0 ? 1 : -1);
    };

    const handleCancel = (pointerEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || pointerEvent.pointerId !== drag.pointerId) return;
      dragRef.current = null;
      cleanup();
      stage.classList.remove("is-dragging");
      stage.style.setProperty("--pj-drag-x", "0px");
    };

    dragCleanupRef.current = cleanup;
    window.addEventListener("pointermove", handleMove, { passive: false });
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);
  }, [navigate]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigate(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      navigate(1);
    }
  };

  useEffect(
    () => () => {
      dragCleanupRef.current?.();
      if (clickResetTimerRef.current !== null) {
        window.clearTimeout(clickResetTimerRef.current);
      }
    },
    []
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.addEventListener("pointerdown", handlePointerDown);
    return () => stage.removeEventListener("pointerdown", handlePointerDown);
  }, [handlePointerDown]);

  const visibleSlides = PROJECTS.map((project, projectIndex) => {
    let offset = projectIndex - activeIndex;
    if (offset > PROJECTS.length / 2) offset -= PROJECTS.length;
    else if (offset < -PROJECTS.length / 2) offset += PROJECTS.length;

    return {
      offset,
      projectIndex,
      project,
    };
  });

  return (
    <section id="projects" className="relative py-10 md:py-12">
      <div className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-cyanx/[0.05] blur-[130px]" />
      <div className="relative mx-auto max-w-7xl px-6">
        <SectionHeading
          index="03"
          kicker="DEPLOYED BUILDS"
          title="Featured"
          accent="Projects."
          blurb="Practical builds from my learning journey — every project here started as a concept I wanted to understand, and shipped as working code."
        />

        <div className={`pj-carousel ${reducedMotion ? "is-reduced-motion" : ""} ${activeProject ? "is-modal-open" : ""}`}>
          <div
            ref={stageRef}
            className="pj-carousel-stage"
            role="group"
            aria-roledescription="carousel"
            aria-label="Featured projects"
            tabIndex={0}
            onKeyDown={handleKeyDown}
          >
            {visibleSlides.map(({ offset, projectIndex, project }) => {
              const isActive = offset === 0;
              const slidePosition = offset === 0
                ? "active"
                : offset === -1
                  ? "previous"
                  : offset === 1
                    ? "next"
                    : offset < 0
                      ? "distant-previous"
                      : "distant-next";
              return (
                <div
                  key={project.id}
                  className={`pj-carousel-slide pj-carousel-slide--${slidePosition}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${projectIndex + 1} of ${PROJECTS.length}: ${project.title}`}
                  aria-hidden={!isActive}
                >
                  <div className="pj-carousel-slide-motion">
                    <ProjectCard
                      project={project}
                      index={projectIndex}
                      isActive={isActive}
                      onOpen={setActiveProject}
                      onActivate={setActiveIndex}
                      suppressClickRef={suppressClickRef}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pj-carousel-controls">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Previous project"
              className="pj-carousel-control"
            >
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <div className="pj-carousel-status">
              <span aria-live="polite" aria-atomic="true">
                {String(activeIndex + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}
              </span>
              <span className="pj-carousel-status-title">{PROJECTS[activeIndex].title}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate(1)}
              aria-label="Next project"
              className="pj-carousel-control"
            >
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
          <p className="pj-carousel-hint">Drag or use the arrow keys to explore</p>
        </div>
      </div>

      <AnimatePresence>
        {activeProject && (
          <ProjectDetails
            key={activeProject.id}
            project={activeProject}
            onClose={closeProject}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
