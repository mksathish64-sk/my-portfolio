import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import "./portfolio-companion.css";

const SECTIONS = [
  { id: "home", label: "Hero", message: "Welcome! Let's explore this portfolio." },
  { id: "about", label: "About", message: "Here's a little about the developer." },
  { id: "skills", label: "Skills", message: "Let's explore the technology stack!" },
  { id: "projects", label: "Projects", message: "Check out what I've built." },
  { id: "certifications", label: "Certifications", message: "Here are the achievements." },
  { id: "education", label: "Education", message: "Let's look at the academic journey." },
  { id: "contact", label: "Contact", message: "Have a project in mind? Let's connect!" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];
type MovementPhase = "idle" | "travelling" | "arriving";
type MotionState = MovementPhase | "interacting";
type TravelDirection = "left" | "right" | "up" | "down";

type PositionPoint = { x: number; y: number };

const DESKTOP_POSITIONS: Record<SectionId, PositionPoint> = {
  home: { x: 1, y: 1 },
  about: { x: 0, y: 1 },
  skills: { x: 0, y: 0.5 },
  projects: { x: 0, y: 0 },
  certifications: { x: 1, y: 0 },
  education: { x: 1, y: 0.5 },
  contact: { x: 1, y: 0.88 },
};

const MOBILE_POSITIONS: Record<SectionId, PositionPoint> = {
  home: { x: 1, y: 1 },
  about: { x: 0.66, y: 0.78 },
  skills: { x: 0.3, y: 0.62 },
  projects: { x: 0.66, y: 0.78 },
  certifications: { x: 0.3, y: 0.62 },
  education: { x: 0.66, y: 0.78 },
  contact: { x: 1, y: 0.86 },
};

function getPositionMap() {
  return window.matchMedia("(max-width: 640px)").matches
    ? MOBILE_POSITIONS
    : DESKTOP_POSITIONS;
}

function isSamePosition(from: SectionId, to: SectionId) {
  const positions = getPositionMap();
  return positions[from].x === positions[to].x && positions[from].y === positions[to].y;
}

function getTravelDirection(from: SectionId, to: SectionId): TravelDirection {
  const positions = getPositionMap();
  const deltaX = positions[to].x - positions[from].x;
  const deltaY = positions[to].y - positions[from].y;

  if (Math.abs(deltaX) > Math.abs(deltaY)) return deltaX > 0 ? "right" : "left";
  return deltaY > 0 ? "down" : "up";
}

export default function PortfolioCompanion() {
  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const [panelOpen, setPanelOpen] = useState(false);
  const [noticeVisible, setNoticeVisible] = useState(true);
  const [isWaving, setIsWaving] = useState(true);
  const [motionState, setMotionState] = useState<MotionState>("idle");
  const [destinationSection, setDestinationSection] = useState<SectionId>("home");
  const [travelDirection, setTravelDirection] = useState<TravelDirection>("left");
  const [panelAlignment, setPanelAlignment] = useState<"left" | "right" | "center">("right");
  const [panelVerticalAlignment, setPanelVerticalAlignment] = useState<"above" | "below">("above");
  const activeSectionRef = useRef<SectionId>("home");
  const noticeTimerRef = useRef<number | null>(null);
  const movementPhaseRef = useRef<MovementPhase>("idle");
  const destinationSectionRef = useRef<SectionId>("home");
  const travelOriginRef = useRef<SectionId>("home");
  const queuedDestinationRef = useRef<SectionId | null>(null);
  const panelOpenRef = useRef(false);
  const travelPausedRef = useRef(false);
  const companionRef = useRef<HTMLDivElement | null>(null);
  const movementSequenceRef = useRef(0);
  const movementTimersRef = useRef<{ travel: number | null; arrival: number | null }>({
    travel: null,
    arrival: null,
  });

  const clearMovementTimers = () => {
    if (movementTimersRef.current.travel !== null) {
      window.clearTimeout(movementTimersRef.current.travel);
    }
    if (movementTimersRef.current.arrival !== null) {
      window.clearTimeout(movementTimersRef.current.arrival);
    }
    movementTimersRef.current = { travel: null, arrival: null };
    movementSequenceRef.current += 1;
  };

  const setMovementPhase = (phase: MovementPhase) => {
    movementPhaseRef.current = phase;
    setMotionState(panelOpenRef.current ? "interacting" : phase);
  };

  function scheduleTravelCompletion(sequence: number) {
    movementTimersRef.current.travel = window.setTimeout(() => {
      if (sequence !== movementSequenceRef.current) return;
      movementTimersRef.current.travel = null;
      setMovementPhase("arriving");

      movementTimersRef.current.arrival = window.setTimeout(() => {
        if (sequence !== movementSequenceRef.current) return;
        movementTimersRef.current.arrival = null;
        setMovementPhase("idle");

        const queuedDestination = queuedDestinationRef.current;
        queuedDestinationRef.current = null;
        if (queuedDestination && queuedDestination !== destinationSectionRef.current) {
          if (panelOpenRef.current) queuedDestinationRef.current = queuedDestination;
          else requestTravel(queuedDestination);
        } else showNotice();
      }, 620);
    }, 900);
  }

  function startTravel(nextSection: SectionId) {
    if (panelOpenRef.current) {
      queuedDestinationRef.current = nextSection;
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      clearMovementTimers();
      queuedDestinationRef.current = null;
      travelPausedRef.current = false;
      if (companionRef.current) {
        companionRef.current.style.transform = "";
        companionRef.current.style.transition = "";
      }
      travelOriginRef.current = destinationSectionRef.current;
      destinationSectionRef.current = nextSection;
      setDestinationSection(nextSection);
      setMovementPhase("idle");
      showNotice();
      return;
    }

    clearMovementTimers();
    const sequence = movementSequenceRef.current;
    travelOriginRef.current = destinationSectionRef.current;
    setTravelDirection(getTravelDirection(travelOriginRef.current, nextSection));
    destinationSectionRef.current = nextSection;
    queuedDestinationRef.current = null;
    setDestinationSection(nextSection);
    setMovementPhase("travelling");
    scheduleTravelCompletion(sequence);
  }

  function resumePausedTravel(nextSection: SectionId) {
    travelPausedRef.current = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      startTravel(nextSection);
      return;
    }

    clearMovementTimers();
    const sequence = movementSequenceRef.current;
    if (nextSection !== destinationSectionRef.current) {
      travelOriginRef.current = destinationSectionRef.current;
      setTravelDirection(getTravelDirection(travelOriginRef.current, nextSection));
      destinationSectionRef.current = nextSection;
      setDestinationSection(nextSection);
    }
    queuedDestinationRef.current = null;
    setMovementPhase("travelling");

    const companion = companionRef.current;
    if (companion) {
      companion.style.transition = "none";
      window.requestAnimationFrame(() => {
        if (!companion.isConnected) return;
        companion.style.transform = "";
        companion.style.transition = "";
      });
    }
    scheduleTravelCompletion(sequence);
  }

  function requestTravel(nextSection: SectionId) {
    if (travelPausedRef.current) {
      queuedDestinationRef.current = nextSection;
      return;
    }
    if (isSamePosition(nextSection, destinationSectionRef.current)) {
      queuedDestinationRef.current = null;
      destinationSectionRef.current = nextSection;
      setDestinationSection(nextSection);
      if (movementPhaseRef.current === "idle") showNotice();
      return;
    }
    if (nextSection === destinationSectionRef.current) {
      queuedDestinationRef.current = null;
      return;
    }
    if (panelOpenRef.current) {
      queuedDestinationRef.current = nextSection;
      return;
    }
    if (movementPhaseRef.current !== "idle") {
      queuedDestinationRef.current = nextSection;
      return;
    }
    startTravel(nextSection);
  }

  const showNotice = () => {
    setNoticeVisible(true);
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setNoticeVisible(false);
      noticeTimerRef.current = null;
    }, 3400);
  };

  const hideNotice = () => {
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = null;
    setNoticeVisible(false);
  };

  const pauseTravelForGuide = () => {
    if (movementPhaseRef.current === "travelling") {
      const companion = companionRef.current;
      if (companion) {
        const currentTransform = window.getComputedStyle(companion).transform;
        companion.style.transition = "none";
        companion.style.transform = currentTransform;
        companion.getBoundingClientRect();
      }
      travelPausedRef.current = true;
      clearMovementTimers();
      movementPhaseRef.current = "idle";
    } else if (movementPhaseRef.current === "arriving") {
      clearMovementTimers();
      movementPhaseRef.current = "idle";
    }
  };

  const openGuide = () => {
    hideNotice();
    pauseTravelForGuide();
    const companion = companionRef.current;
    if (companion) {
      const bounds = companion.getBoundingClientRect();
      const panelWidth = Math.min(300, window.innerWidth - 24);
      const roomToRight = window.innerWidth - bounds.left;
      const roomToLeft = bounds.right;
      const alignment =
        roomToRight >= panelWidth && roomToLeft >= panelWidth
          ? roomToRight >= roomToLeft
            ? "left"
            : "right"
          : roomToRight >= panelWidth
            ? "left"
            : roomToLeft >= panelWidth
              ? "right"
              : "center";
      setPanelAlignment(alignment);
      const estimatedPanelHeight = Math.min(440, window.innerHeight - 136, 330);
      const roomAbove = bounds.top;
      const roomBelow = window.innerHeight - bounds.bottom;
      setPanelVerticalAlignment(
        roomAbove >= estimatedPanelHeight || roomAbove >= roomBelow ? "above" : "below"
      );
      if (alignment === "center") {
        companion.style.setProperty(
          "--panel-left",
          `${window.innerWidth / 2 - bounds.left - panelWidth / 2}px`
        );
      }
    }
    panelOpenRef.current = true;
    setPanelOpen(true);
    setMotionState("interacting");
  };

  const closeGuide = () => {
    panelOpenRef.current = false;
    setPanelOpen(false);
    companionRef.current?.style.removeProperty("--panel-left");
    if (travelPausedRef.current) {
      const nextSection = queuedDestinationRef.current ?? destinationSectionRef.current;
      resumePausedTravel(nextSection);
      return;
    }
    setMotionState(movementPhaseRef.current);
    const queuedDestination = queuedDestinationRef.current;
    if (queuedDestination && movementPhaseRef.current === "idle") {
      queuedDestinationRef.current = null;
      startTravel(queuedDestination);
    }
  };

  useEffect(() => {
    const scores = new Map<SectionId, number>();
    let settleTimer: number | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const sectionId = entry.target.id as SectionId;
          if (entry.isIntersecting) scores.set(sectionId, entry.intersectionRect.height);
          else scores.delete(sectionId);
        }

        let nextSection: SectionId | null = null;
        let highestScore = -1;
        for (const [sectionId, score] of scores) {
          if (
            score > highestScore ||
            (score === highestScore && sectionId === activeSectionRef.current)
          ) {
            highestScore = score;
            nextSection = sectionId;
          }
        }

        if (!nextSection || nextSection === activeSectionRef.current) {
          if (settleTimer !== null) {
            window.clearTimeout(settleTimer);
            settleTimer = null;
          }
          return;
        }
        if (settleTimer !== null) window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => {
          settleTimer = null;
          if (nextSection === activeSectionRef.current) return;
          activeSectionRef.current = nextSection;
          setActiveSection(nextSection);
          panelOpenRef.current = false;
          setPanelOpen(false);
          if (travelPausedRef.current) resumePausedTravel(nextSection);
          else requestTravel(nextSection);
        }, 140);
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: 0 }
    );

    for (const section of SECTIONS) {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    }

    const waveTimer = window.setTimeout(() => setIsWaving(false), 1900);
    noticeTimerRef.current = window.setTimeout(() => {
      setNoticeVisible(false);
      noticeTimerRef.current = null;
    }, 3400);

    return () => {
      observer.disconnect();
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      window.clearTimeout(waveTimer);
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
      clearMovementTimers();
    };
  }, []);

  useEffect(() => {
    if (!panelOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeGuide();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [panelOpen]);

  const section = SECTIONS.find(({ id }) => id === activeSection) ?? SECTIONS[0];

  return (
    <div
      ref={companionRef}
      className={`portfolio-companion is-${motionState} is-at-${destinationSection}`}
      data-direction={travelDirection}
      data-panel-alignment={panelAlignment}
      data-panel-vertical={panelVerticalAlignment}
    >
      {noticeVisible && !panelOpen && (
        <div className="portfolio-companion__notice" role="status" aria-live="polite">
          {section.message}
        </div>
      )}

      <div className="portfolio-companion__particles" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      {panelOpen && (
        <aside
          id="portfolio-guide-panel"
          className="portfolio-companion__panel"
          aria-label="Portfolio guide"
        >
          <div className="portfolio-companion__panel-heading">
            <div>
              <span className="portfolio-companion__eyebrow">PORTFOLIO GUIDE</span>
              <h2>Explore with me</h2>
            </div>
            <button
              type="button"
              className="portfolio-companion__close"
              onClick={closeGuide}
              aria-label="Minimize portfolio guide"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="portfolio-companion__current">
            <span>NOW EXPLORING · {section.label.toUpperCase()}</span>
            <p>{section.message}</p>
          </div>

          <nav className="portfolio-companion__links" aria-label="Portfolio sections">
            {SECTIONS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={activeSection === id ? "location" : undefined}
                onClick={closeGuide}
              >
                <span>{label}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </aside>
      )}

      <button
        type="button"
        className="portfolio-companion__button"
        onClick={panelOpen ? closeGuide : openGuide}
        aria-label={panelOpen ? "Close portfolio guide" : "Open portfolio guide"}
        aria-expanded={panelOpen}
        aria-controls="portfolio-guide-panel"
      >
        <svg
          className={`portfolio-companion__robot${panelOpen ? " is-guiding" : ""}${isWaving ? " is-waving" : ""}`}
          viewBox="0 0 160 184"
          role="img"
          aria-label="Friendly white robot guide"
        >
          <defs>
            <linearGradient id="companion-shell" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.52" stopColor="#dce8f1" />
              <stop offset="1" stopColor="#93a8ba" />
            </linearGradient>
            <linearGradient id="companion-shell-edge" x1="0" y1="0" x2="0.9" y2="1">
              <stop offset="0" stopColor="#f8fdff" />
              <stop offset="1" stopColor="#a8bac8" />
            </linearGradient>
            <linearGradient id="companion-face" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0" stopColor="#13263a" />
              <stop offset="1" stopColor="#06101d" />
            </linearGradient>
            <radialGradient id="companion-eye">
              <stop offset="0" stopColor="#baf8ff" />
              <stop offset="0.4" stopColor="#49e5ff" />
              <stop offset="1" stopColor="#1699e6" />
            </radialGradient>
          </defs>

          <ellipse cx="80" cy="170" rx="40" ry="7" fill="#020710" opacity=".48" />
          <path d="M62 145v12m36-12v12" fill="none" stroke="#8da2b3" strokeWidth="12" strokeLinecap="round" />
          <path d="M60 158h5m31 0h5" fill="none" stroke="#eaf4fb" strokeWidth="10" strokeLinecap="round" />

          <g className="portfolio-companion__arm portfolio-companion__arm--left">
            <path d="M47 103c-13 3-20 12-19 25" fill="none" stroke="#8298aa" strokeWidth="13" strokeLinecap="round" />
            <path d="M47 102c-12 3-18 12-17 24" fill="none" stroke="url(#companion-shell)" strokeWidth="9" strokeLinecap="round" />
            <circle cx="30" cy="129" r="7" fill="url(#companion-shell-edge)" />
          </g>

          <g className="portfolio-companion__arm portfolio-companion__arm--wave">
            <path d="M113 103c14 2 21 11 19 24" fill="none" stroke="#8298aa" strokeWidth="13" strokeLinecap="round" />
            <path d="M113 102c13 2 19 11 17 23" fill="none" stroke="url(#companion-shell)" strokeWidth="9" strokeLinecap="round" />
            <circle cx="130" cy="128" r="7" fill="url(#companion-shell-edge)" />
          </g>

          <rect x="49" y="99" width="62" height="54" rx="21" fill="url(#companion-shell-edge)" stroke="#effaff" strokeOpacity=".7" />
          <path d="M57 115c12-8 34-8 46 0v24c-12 8-34 8-46 0z" fill="#d2e0e9" opacity=".45" />
          <rect x="72" y="91" width="16" height="15" rx="7" fill="#879bad" />
          <rect x="75" y="92" width="10" height="11" rx="5" fill="url(#companion-shell)" />
          <rect x="71" y="119" width="18" height="15" rx="5" fill="#0b1c2a" stroke="#8feeff" strokeOpacity=".5" />
          <circle cx="80" cy="126.5" r="3.5" fill="#4be7ff" />
          <path d="M80 120v13" stroke="#d7fbff" strokeOpacity=".8" />

          <g className="portfolio-companion__head">
            <path d="M80 29V19" stroke="#a9bdcb" strokeWidth="4" strokeLinecap="round" />
            <circle cx="80" cy="16" r="6" fill="#35d8f6" />
            <circle cx="80" cy="16" r="10" fill="#35d8f6" opacity=".12" />
            <rect x="38" y="31" width="84" height="69" rx="27" fill="url(#companion-shell)" stroke="#f5fbff" strokeOpacity=".85" />
            <path d="M51 40c13-9 45-10 58 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
            <rect x="47" y="45" width="66" height="43" rx="18" fill="url(#companion-face)" stroke="#58758a" strokeOpacity=".75" />
            <rect x="52" y="50" width="56" height="33" rx="14" fill="#071624" />
            <ellipse className="portfolio-companion__eye" cx="66" cy="65" rx="7" ry="9" fill="url(#companion-eye)" />
            <ellipse className="portfolio-companion__eye" cx="94" cy="65" rx="7" ry="9" fill="url(#companion-eye)" />
            <circle cx="64" cy="62" r="2" fill="#efffff" opacity=".9" />
            <circle cx="92" cy="62" r="2" fill="#efffff" opacity=".9" />
            <path d="M74 78c4 3 8 3 12 0" fill="none" stroke="#75eaff" strokeWidth="1.8" strokeLinecap="round" opacity=".9" />
            <rect x="33" y="56" width="7" height="19" rx="3.5" fill="#95aabc" />
            <rect x="120" y="56" width="7" height="19" rx="3.5" fill="#95aabc" />
          </g>
        </svg>
      </button>

      <span className="portfolio-companion__glow" aria-hidden="true" />
    </div>
  );
}
