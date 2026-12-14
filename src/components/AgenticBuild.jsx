import { useEffect, useState } from "react";

const AGENTS = [
  { name: "NOVA", color: "#fb7185" },
  { name: "PIXEL", color: "#60a5fa" },
  { name: "STACK", color: "#34d399" },
  { name: "MOTION", color: "#c084fc" },
  { name: "SENTRY", color: "#fbbf24" },
];

const TARGET_SELECTOR = [
  "section h1",
  "section h2",
  "section h3",
  "section p",
  "section a",
  "section button",
  "section img",
  "section li",
  "section form",
  "section .grid > div",
].join(",");

export default function AgenticBuild() {
  const [cursors, setCursors] = useState([]);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(motionQuery.matches);
    updateMotionPreference();
    motionQuery.addEventListener?.("change", updateMotionPreference);

    if (motionQuery.matches) {
      return () => motionQuery.removeEventListener?.("change", updateMotionPreference);
    }

    const targets = Array.from(document.querySelectorAll(TARGET_SELECTOR));
    const cursorMap = new Map();
    let nextAgent = 0;
    let frame = 0;
    let observer;
    const finishTimers = new Set();

    const positionCursors = () => {
      const visible = [];

      cursorMap.forEach((target, agentIndex) => {
        if (!target.isConnected || !target.classList.contains("agentic-is-building")) {
          cursorMap.delete(agentIndex);
          return;
        }

        const rect = target.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;

        visible.push({
          agent: AGENTS[agentIndex],
          agentIndex,
          left: Math.max(4, Math.min(rect.left, window.innerWidth - 120)),
          top: Math.max(4, Math.min(rect.top + rect.height / 2, window.innerHeight - 32)),
          width: Math.max(36, rect.width),
        });
      });

      setCursors(visible);
    };

    const schedulePosition = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(positionCursors);
    };

    const startBuild = (target) => {
      if (target.dataset.agenticStarted) return;
      target.dataset.agenticStarted = "true";

      const agentIndex = nextAgent % AGENTS.length;
      nextAgent += 1;
      target.dataset.agenticAgent = String(agentIndex);
      target.style.setProperty("--agent-color", AGENTS[agentIndex].color);
      target.classList.add("agentic-is-building");
      cursorMap.set(agentIndex, target);
      schedulePosition();

      const finish = (event) => {
        if (event && event.target !== target) return;
        target.classList.remove("agentic-is-building");
        target.classList.add("agentic-is-built");
        cursorMap.delete(agentIndex);
        schedulePosition();
      };

      target.addEventListener("animationend", finish, { once: true });
      const timer = window.setTimeout(() => {
        finish();
        finishTimers.delete(timer);
      }, 1500);
      finishTimers.add(timer);
    };

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startBuild(entry.target);
            observer.unobserve(entry.target);
          }
        });
        schedulePosition();
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    targets.forEach((target) => {
      target.classList.add("agentic-build-target");
      observer.observe(target);
    });

    const updateProgress = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(maxScroll > 0 ? Math.min(100, Math.round((window.scrollY / maxScroll) * 100)) : 0);
      schedulePosition();
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();

    return () => {
      cancelAnimationFrame(frame);
      finishTimers.forEach((timer) => window.clearTimeout(timer));
      finishTimers.clear();
      observer?.disconnect();
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      motionQuery.removeEventListener?.("change", updateMotionPreference);
      targets.forEach((target) => {
        target.classList.remove("agentic-build-target", "agentic-is-building", "agentic-is-built");
        delete target.dataset.agenticStarted;
        delete target.dataset.agenticAgent;
        target.style.removeProperty("--agent-color");
      });
    };
  }, []);

  return (
    <div className="agentic-build" aria-hidden="true">
      <div className="agentic-build__hud">
        <div className="agentic-build__hud-top">
          <span className="agentic-build__pulse" />
          <span>AGENTIC BUILD TEAM</span>
          <span className="agentic-build__count">05 AGENTS</span>
        </div>
        <div className="agentic-build__stage">
          {cursors.length ? "Agents are constructing this section" : "Waiting for the next section"}
        </div>
        <div className="agentic-build__track">
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="agentic-build__meta">
          <span>PAGE ASSEMBLY</span>
          <span>{progress}%</span>
        </div>
      </div>

      {cursors.map((cursor) => (
        <div
          key={cursor.agentIndex}
          className="agent-cursor agent-cursor--working"
          style={{
            left: cursor.left,
            top: cursor.top,
            "--agent-color": cursor.agent.color,
            "--target-width": `${cursor.width}px`,
          }}
        >
          <span className="agent-cursor__beam" />
          <svg viewBox="0 0 22 26" aria-hidden="true">
            <path
              d="M2 1.8 19.2 15l-7.3 1.1-3.7 7.1L2 1.8Z"
              fill={cursor.agent.color}
              stroke="#09090b"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span className="agent-cursor__label">
            <span className="agent-cursor__dot" />
            {cursor.agent.name}
            <span className="agent-cursor__typing">BUILDING</span>
          </span>
        </div>
      ))}
    </div>
  );
}
