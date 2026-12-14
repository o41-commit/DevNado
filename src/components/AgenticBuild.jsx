import { useLayoutEffect, useState } from "react";

const AGENTS = [
  { id: 0, name: "NOVA", color: "#fb7185" },
  { id: 1, name: "PIXEL", color: "#60a5fa" },
  { id: 2, name: "STACK", color: "#34d399" },
  { id: 3, name: "MOTION", color: "#c084fc" },
  { id: 4, name: "SENTRY", color: "#fbbf24" },
];

const TARGET_SELECTOR = [
  "main :is(h1, h2, h3, h4, p, a, button, li, label, small, strong, em, span, time, code, mark, b, u, blockquote, figcaption, img, svg, input, textarea, select)",
  "footer :is(h1, h2, h3, h4, p, a, button, li, label, small, strong, em, span, time, code, mark, b, u, blockquote, figcaption, img, svg)",
  "main .grid > div",
  "main .space-y-24 > div",
  "main .space-y-12 > div",
  "main form",
  "footer .grid > div",
  "main [data-agent-build]",
  "footer [data-agent-build]",
  "main [class*='rounded-full'][class*='inline-flex']",
  "footer [class*='rounded-full'][class*='inline-flex']",
].join(",");

function isDropFromTopTarget(el) {
  const tag = el.tagName.toLowerCase();
  return tag === "h1" || tag === "h2";
}

function isImageTarget(el) {
  return el.tagName.toLowerCase() === "img";
}

function isCardTarget(el) {
  return el.matches(".grid > div, .space-y-24 > div, .space-y-12 > div, form, [data-agent-build='card']");
}

function isIndependentControl(el) {
  return /^(input|textarea|select|img)$/i.test(el.tagName);
}

function collectTypeableTextNodes(root) {
  const nodes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest(".agentic-build")) return NodeFilter.FILTER_REJECT;
      if (parent.closest("[data-no-agent-type]")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let current = walker.nextNode();
  while (current) {
    nodes.push({
      node: current,
      fullText: current.nodeValue,
      claimed: false,
      done: false,
      splitHandled: false,
    });
    current = walker.nextNode();
  }
  return nodes;
}

export default function AgenticBuild() {
  const [cursors, setCursors] = useState([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useLayoutEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(motionQuery.matches);
    updateMotionPreference();
    motionQuery.addEventListener?.("change", updateMotionPreference);

    if (motionQuery.matches) {
      return () => motionQuery.removeEventListener?.("change", updateMotionPreference);
    }

    const rootContainer = document.querySelector("#root") || document.body;
    rootContainer.classList.add("agentic-stage-active");

    let cancelled = false;
    let rafId = 0;

    const queue = [];
    const registeredTargets = new Set();
    const claimedTargets = new Set();
    const activeElements = new Set();
    const agentLiveMap = new Map(); // agentId -> { target, mode, x, y }
    const restoreActions = [];

    // Hide decorative rings around images until their image is rendered
    const hideHeroImageRings = (imgEl) => {
      const frame = imgEl.closest(".group");
      if (!frame) return;
      const rings = Array.from(frame.children).filter(
        (child) => child !== imgEl.parentElement && !child.contains(imgEl)
      );
      rings.forEach((ring) => ring.classList.add("agentic-ring-pending"));
      imgEl._agenticRings = rings;
    };

    const revealHeroImageRings = (imgEl) => {
      if (!imgEl._agenticRings) return;
      imgEl._agenticRings.forEach((ring) => {
        ring.classList.remove("agentic-ring-pending");
        ring.classList.add("agentic-ring-ready");
      });
    };

    // Hide inner icons inside cards until the card finishes framing
    const hideNestedIcons = (target) => {
      const icons = Array.from(target.querySelectorAll("svg"));
      icons.forEach((svg) => svg.classList.add("agentic-icon-pending"));
      target._agenticIcons = icons;
    };

    const revealNestedIcons = (target) => {
      if (!target._agenticIcons) return;
      target._agenticIcons.forEach((svg) => {
        svg.classList.remove("agentic-icon-pending");
        svg.classList.add("agentic-icon-ready");
      });
    };

    const registerTarget = (el) => {
      if (!el || registeredTargets.has(el) || el.closest(".agentic-build")) return;

      // Skip child elements inside an already-registered card or heading, EXCEPT images
      const ancestorTarget = el.parentElement?.closest(".agentic-target");
      if (ancestorTarget && !isIndependentControl(el)) return;

      registeredTargets.add(el);
      el.classList.add("agentic-target", "agentic-pending");

      if (isDropFromTopTarget(el)) el.classList.add("agentic-drop-target");
      if (isImageTarget(el)) {
        el.classList.add("agentic-img-target");
        hideHeroImageRings(el);
      }
      if (el.tagName.toLowerCase() === "svg") el.classList.add("agentic-svg-target");
      hideNestedIcons(el);
      if (isCardTarget(el)) el.classList.add("agentic-card-target");

      const textNodes = collectTypeableTextNodes(el);
      if (textNodes.length > 0) {
        textNodes.forEach((item) => {
          item.node.nodeValue = "";
        });
        el._agenticTextNodes = textNodes;
        restoreActions.push(() => {
          textNodes.forEach(({ node, fullText }) => {
            if (node.isConnected) node.nodeValue = fullText;
          });
        });
      }

      queue.push(el);
    };

    const scanAndRegisterAll = () => {
      const found = Array.from(rootContainer.querySelectorAll(TARGET_SELECTOR));
      found.forEach(registerTarget);
    };

    // Initial synchronous scan BEFORE first paint
    scanAndRegisterAll();

    // Watch for route changes / lazy-mounted sections + protect emptied text nodes from React state resets
    const mutationObserver = new MutationObserver((mutations) => {
      let addedNew = false;
      for (const m of mutations) {
        if (m.type === "childList" && m.addedNodes.length > 0) {
          addedNew = true;
        }
        if (m.type === "characterData") {
          const textNode = m.target;
          const owner = textNode.parentElement?.closest(".agentic-target");
          if (
            owner &&
            owner.classList.contains("agentic-pending") &&
            !textNode.parentElement?.closest("[data-no-agent-type]") &&
            textNode.nodeValue !== ""
          ) {
            textNode.nodeValue = "";
          }
        }
      }
      if (addedNew) {
        scanAndRegisterAll();
        scheduleSync();
      }
    });

    mutationObserver.observe(rootContainer, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const getStandbyPosition = (agentId, now) => {
      const vw = Math.max(320, window.innerWidth);
      const vh = Math.max(320, window.innerHeight);
      const spreadX = Math.min(vw - 180, Math.max(120, vw * 0.65));
      const baseX = 36 + ((agentId + 0.5) / AGENTS.length) * spreadX;
      const baseY = Math.min(vh - 90, 140 + ((agentId * 88) % Math.max(120, vh - 220)));

      const driftX = Math.sin(now * 0.0014 + agentId * 1.7) * 28;
      const driftY = Math.cos(now * 0.0011 + agentId * 2.1) * 18;

      return {
        x: Math.round(Math.max(12, Math.min(vw - 160, baseX + driftX))),
        y: Math.round(Math.max(88, Math.min(vh - 52, baseY + driftY))),
      };
    };

    const syncCursors = () => {
      rafId = 0;
      const now = performance.now();
      const nextCursors = AGENTS.map((agent) => {
        const entry = agentLiveMap.get(agent.id);
        if (entry && entry.target?.isConnected) {
          const rect = entry.target.getBoundingClientRect();
          const inView = rect.bottom > -40 && rect.top < window.innerHeight + 40;
          if (inView) {
            const x = Math.max(12, Math.min(entry.x, window.innerWidth - 160));
            const y = Math.max(12, Math.min(entry.y, window.innerHeight - 48));
            return {
              agentId: agent.id,
              agent,
              mode: entry.mode,
              x: Math.round(x),
              y: Math.round(y),
              idle: false,
            };
          }
        }

        const standby = getStandbyPosition(agent.id, now);
        return {
          agentId: agent.id,
          agent,
          mode: "STANDBY",
          x: standby.x,
          y: standby.y,
          idle: true,
        };
      });

      setCursors(nextCursors);
    };

    const scheduleSync = () => {
      if (!rafId && !cancelled) {
        rafId = requestAnimationFrame(syncCursors);
      }
    };

    const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

    const isNearViewport = (el) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return false;
      return rect.top < window.innerHeight * 1.15 && rect.bottom > -120;
    };

    const bringDownFromTop = async (target, agent) => {
      const rect = target.getBoundingClientRect();
      const startY = Math.max(24, rect.top - 68);
      const endY = rect.top + 8;
      const x = rect.left + Math.min(24, rect.width * 0.15);

      target.classList.remove("agentic-pending");
      target.classList.add("agentic-bringing-in");

      const steps = 15;
      for (let i = 0; i <= steps; i += 1) {
        if (cancelled || !target.isConnected) return;
        const t = i / steps;
        const eased = 1 - Math.pow(1 - t, 3);
        const offsetY = -68 * (1 - eased);
        target.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;
        target.style.opacity = String(Math.min(1, t * 1.25));

        agentLiveMap.set(agent.id, {
          target,
          mode: "DROP TOP",
          x,
          y: startY + (endY - startY) * eased - 14,
        });
        scheduleSync();
        await sleep(16);
      }

      target.style.transform = "";
      target.style.opacity = "";
      target.classList.remove("agentic-bringing-in");
    };

    const renderImageLikeAgent = async (target, agent) => {
      target.classList.remove("agentic-pending");
      target.classList.add("agentic-rendering-img");

      const rect = target.getBoundingClientRect();
      const startX = rect.left + 10;
      const endX = rect.left + Math.max(28, rect.width - 24);
      const y = rect.top + rect.height * 0.45;

      const steps = 20;
      for (let i = 0; i <= steps; i += 1) {
        if (cancelled || !target.isConnected) return;
        const pct = Math.round((i / steps) * 100);
        target.style.setProperty("--render-progress", `${pct}%`);

        agentLiveMap.set(agent.id, {
          target,
          mode: `IMG ${pct}%`,
          x: startX + ((endX - startX) * i) / steps,
          y,
        });
        scheduleSync();
        await sleep(24);
      }

      target.style.removeProperty("--render-progress");
      target.classList.remove("agentic-rendering-img");
      revealHeroImageRings(target);
    };

    const scaffoldCardLikeAgent = async (target, agent) => {
      target.classList.remove("agentic-pending");
      target.classList.add("agentic-card-scaffolding");

      const rect = target.getBoundingClientRect();
      agentLiveMap.set(agent.id, {
        target,
        mode: "FRAME",
        x: rect.left + 12,
        y: rect.top + 12,
      });
      scheduleSync();
      await sleep(220);
      target.classList.remove("agentic-card-scaffolding");
    };

    const typeChunk = async (target, entry, agent, startIndex, endIndex, caret) => {
      const { node, fullText } = entry;
      const len = endIndex - startIndex;
      const stepSize = len > 120 ? 5 : len > 45 ? 3 : 2;
      const delay = len > 120 ? 9 : 13;

      for (let pos = startIndex; pos < endIndex; pos += stepSize) {
        if (cancelled || !node.isConnected) return;
        const nextEnd = Math.min(endIndex, pos + stepSize);
        const currentSlice = fullText.slice(0, nextEnd);
        if (currentSlice.length >= (node.nodeValue?.length ?? 0)) {
          node.nodeValue = currentSlice;
        }

        if (caret && node.parentElement && caret.parentElement !== node.parentElement) {
          node.after(caret);
        }

        const caretRect = caret?.getBoundingClientRect();
        const fallbackRect = target.getBoundingClientRect();
        agentLiveMap.set(agent.id, {
          target,
          mode: "TYPING",
          x: caretRect && caretRect.left > 0 ? caretRect.left : fallbackRect.left + 12,
          y: caretRect && caretRect.top > 0 ? caretRect.top : fallbackRect.top + 10,
        });
        scheduleSync();

        await sleep(delay);
      }

      if (node.isConnected && (node.nodeValue?.length ?? 0) < fullText.slice(0, endIndex).length) {
        node.nodeValue = fullText.slice(0, endIndex);
      }
    };

    const typeElementCollaborative = async (target, agent) => {
      const textEntries = target._agenticTextNodes;
      if (!textEntries || !textEntries.length) {
        target.classList.remove("agentic-pending");
        const rect = target.getBoundingClientRect();
        agentLiveMap.set(agent.id, {
          target,
          mode: "PLACING",
          x: rect.left + 10,
          y: rect.top + 10,
        });
        scheduleSync();
        await sleep(130);
        return;
      }

      const caret = document.createElement("span");
      caret.className = "agentic-caret";
      caret.style.setProperty("--agent-color", agent.color);
      caret.setAttribute("aria-hidden", "true");

      while (!cancelled) {
        const nextEntry = textEntries.find((item) => !item.claimed && !item.done);
        if (!nextEntry) break;

        nextEntry.claimed = true;
        const fullText = nextEntry.fullText;

        if (fullText.length > 80 && !nextEntry.splitHandled) {
          nextEntry.splitHandled = true;
          const mid = Math.floor(fullText.length * 0.5);
          await typeChunk(target, nextEntry, agent, 0, mid, caret);
          if (!cancelled && nextEntry.node.isConnected) {
            await typeChunk(target, nextEntry, agent, mid, fullText.length, caret);
          }
          nextEntry.done = true;
        } else {
          await typeChunk(target, nextEntry, agent, 0, fullText.length, caret);
          nextEntry.done = true;
        }
      }

      caret.remove();
    };

    const findAssistTarget = () => {
      for (const el of activeElements) {
        if (!el.isConnected || !isNearViewport(el)) continue;
        const nodes = el._agenticTextNodes;
        if (nodes && nodes.some((item) => !item.claimed && !item.done)) {
          return el;
        }
      }
      return null;
    };

    const runAgentWorker = async (agent) => {
      // Small stagger (0–120ms) so agents pick distinct targets cleanly on initial load
      await sleep(agent.id * 25);

      while (!cancelled) {
        const idx = queue.findIndex((el) => {
          if (!el.isConnected || claimedTargets.has(el)) return false;
          return isNearViewport(el);
        });

        if (idx !== -1) {
          const [target] = queue.splice(idx, 1);
          claimedTargets.add(target);
          activeElements.add(target);

          target.style.setProperty("--agent-color", agent.color);
          target.classList.add("agentic-active-build");

          if (isDropFromTopTarget(target)) {
            await bringDownFromTop(target, agent);
            await typeElementCollaborative(target, agent);
          } else if (isImageTarget(target)) {
            await renderImageLikeAgent(target, agent);
          } else if (isCardTarget(target)) {
            await scaffoldCardLikeAgent(target, agent);
            await typeElementCollaborative(target, agent);
          } else {
            target.classList.remove("agentic-pending");
            const rect = target.getBoundingClientRect();
            agentLiveMap.set(agent.id, {
              target,
              mode: "BUILDING",
              x: rect.left + 10,
              y: rect.top + 10,
            });
            scheduleSync();
            await typeElementCollaborative(target, agent);
          }

          revealNestedIcons(target);
          target.classList.remove("agentic-active-build");
          target.classList.add("agentic-done");
          activeElements.delete(target);
          agentLiveMap.delete(agent.id);
          scheduleSync();
          continue;
        }

        const assistEl = findAssistTarget();
        if (assistEl) {
          await typeElementCollaborative(assistEl, agent);
          agentLiveMap.delete(agent.id);
          scheduleSync();
          continue;
        }

        agentLiveMap.delete(agent.id);
        scheduleSync();
        await sleep(90);
      }
    };

    const driftInterval = window.setInterval(() => {
      if (!cancelled) scheduleSync();
    }, 60);

    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);
    scheduleSync();

    AGENTS.forEach((agent) => {
      runAgentWorker(agent);
    });

    return () => {
      cancelled = true;
      window.clearInterval(driftInterval);
      if (rafId) cancelAnimationFrame(rafId);
      mutationObserver.disconnect();
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      motionQuery.removeEventListener?.("change", updateMotionPreference);
      rootContainer.classList.remove("agentic-stage-active");

      restoreActions.forEach((fn) => fn());
      document.querySelectorAll(".agentic-caret").forEach((el) => el.remove());
      document
        .querySelectorAll(".agentic-ring-pending, .agentic-ring-ready")
        .forEach((el) => el.classList.remove("agentic-ring-pending", "agentic-ring-ready"));
      document
        .querySelectorAll(".agentic-icon-pending, .agentic-icon-ready")
        .forEach((el) => el.classList.remove("agentic-icon-pending", "agentic-icon-ready"));

      registeredTargets.forEach((el) => {
        el.classList.remove(
          "agentic-target",
          "agentic-pending",
          "agentic-drop-target",
          "agentic-svg-target",
          "agentic-img-target",
          "agentic-card-target",
          "agentic-card-scaffolding",
          "agentic-bringing-in",
          "agentic-rendering-img",
          "agentic-active-build",
          "agentic-done"
        );
        el.style.removeProperty("--agent-color");
        el.style.removeProperty("--render-progress");
        el.style.transform = "";
        el.style.opacity = "";
        delete el._agenticTextNodes;
        delete el._agenticRings;
        delete el._agenticIcons;
      });
    };
  }, []);

  if (reducedMotion || cursors.length === 0) return null;

  return (
    <div className="agentic-build" aria-hidden="true">
      {cursors.map((cursor) => (
        <div
          key={cursor.agentId}
          className={`agent-cursor ${cursor.idle ? "agent-cursor--idle" : ""}`}
          style={{
            transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)`,
            "--agent-color": cursor.agent.color,
          }}
        >
          <div className="agent-cursor__pointer">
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
              <span className="agent-cursor__typing">{cursor.mode}</span>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}