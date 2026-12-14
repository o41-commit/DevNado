import { useEffect, useState } from "react";

const AGENTS = [
  { name: "NOVA", role: "UI architect", color: "#fb7185", phase: 0.02 },
  { name: "PIXEL", role: "Frontend", color: "#60a5fa", phase: 0.23 },
  { name: "STACK", role: "Backend", color: "#34d399", phase: 0.44 },
  { name: "MOTION", role: "Interactions", color: "#c084fc", phase: 0.65 },
  { name: "SENTRY", role: "QA review", color: "#fbbf24", phase: 0.86 },
];

const STAGES = [
  "Planning the interface",
  "Building the experience",
  "Connecting the details",
  "Polishing interactions",
  "Running final checks",
];

function getAgentPosition(progress, phase) {
  const travel = (progress * 1.18 + phase) % 1;
  const x = 12 + travel * 76;
  const y = 22 + (Math.sin((progress * 7.5 + phase * 8) * Math.PI) * 0.5 + 0.5) * 54;

  return { left: `${x}%`, top: `${y}%` };
}

function AgentCursor({ agent, progress, index }) {
  const position = getAgentPosition(progress, agent.phase);

  return (
    <div
      className={`agent-cursor agent-cursor--${index + 1}`}
      style={{ ...position, "--agent-color": agent.color }}
    >
      <svg viewBox="0 0 22 26" aria-hidden="true">
        <path
          d="M2 1.8 19.2 15l-7.3 1.1-3.7 7.1L2 1.8Z"
          fill={agent.color}
          stroke="#09090b"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="agent-cursor__label">
        <span className="agent-cursor__dot" />
        {agent.name}
      </span>
    </div>
  );
}

export default function AgenticBuild() {
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(motionQuery.matches);
    updateMotionPreference();
    motionQuery.addEventListener?.("change", updateMotionPreference);

    let frame = 0;
    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scrollableHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const nextProgress =
          scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
        setProgress(Math.min(1, Math.max(0, nextProgress)));
      });
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      motionQuery.removeEventListener?.("change", updateMotionPreference);
    };
  }, []);

  const stageIndex = Math.min(STAGES.length - 1, Math.floor(progress * STAGES.length));
  const percent = Math.round(progress * 100);

  return (
    <div className={`agentic-build${reducedMotion ? " agentic-build--reduced" : ""}`} aria-hidden="true">
      <div className="agentic-build__hud">
        <div className="agentic-build__hud-top">
          <span className="agentic-build__pulse" />
          <span>AGENTIC BUILD</span>
          <span className="agentic-build__count">05 AGENTS</span>
        </div>
        <div className="agentic-build__stage">{STAGES[stageIndex]}</div>
        <div className="agentic-build__track">
          <span style={{ width: `${percent}%` }} />
        </div>
        <div className="agentic-build__meta">
          <span>PORTFOLIO ASSEMBLY</span>
          <span>{percent}%</span>
        </div>
      </div>

      {!reducedMotion &&
        AGENTS.map((agent, index) => (
          <AgentCursor
            key={agent.name}
            agent={agent}
            index={index}
            progress={progress}
          />
        ))}
    </div>
  );
}
