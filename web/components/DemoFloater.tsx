"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  ListChecks,
  Minimize2,
  RotateCcw,
} from "lucide-react";
import { DEMO_SCENARIOS } from "@/lib/demo-script";

type FloaterState = {
  activeIndex: number;
  checked: Record<string, boolean>;
  completed: Record<string, boolean>;
  collapsed: boolean;
  allDone: boolean;
  pos: { left: number; top: number } | null;
};

const STORAGE_KEY = "ilac-demo-floater-v1";

const DEFAULT_STATE: FloaterState = {
  activeIndex: 0,
  checked: {},
  completed: {},
  collapsed: false,
  allDone: false,
  pos: null,
};

function clampPos(left: number, top: number, el: HTMLElement | null) {
  const pad = 12;
  const w = el?.offsetWidth ?? 360;
  const h = el?.offsetHeight ?? 320;
  return {
    left: Math.max(pad, Math.min(window.innerWidth - w - pad, left)),
    top: Math.max(pad, Math.min(window.innerHeight - h - pad, top)),
  };
}

export function DemoFloater({
  allowedScreens,
  screenSlugs,
  currentRole,
}: {
  allowedScreens: string[];
  screenSlugs: Record<string, string>;
  currentRole: string;
}) {
  const [state, setState] = useState<FloaterState>(DEFAULT_STATE);
  const [mounted, setMounted] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ startX: number; startY: number; origLeft: number; origTop: number } | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FloaterState>;
        const idx = typeof parsed.activeIndex === "number"
          ? Math.max(0, Math.min(DEMO_SCENARIOS.length - 1, parsed.activeIndex))
          : 0;
        setState({
          activeIndex: idx,
          checked: parsed.checked ?? {},
          completed: parsed.completed ?? {},
          collapsed: Boolean(parsed.collapsed),
          allDone: Boolean(parsed.allDone),
          pos: parsed.pos ?? null,
        });
      }
    } catch {
      // Ignore storage errors and keep default demo state.
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors.
    }
  }, [state, mounted]);

  useEffect(() => {
    function onMove(ev: PointerEvent) {
      const d = dragRef.current;
      if (!d) return;
      const next = clampPos(d.origLeft + (ev.clientX - d.startX), d.origTop + (ev.clientY - d.startY), cardRef.current);
      setState((prev) => ({ ...prev, pos: next }));
    }
    function onUp() {
      dragRef.current = null;
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  if (!mounted) return null;

  const scenario = DEMO_SCENARIOS[state.activeIndex] ?? DEMO_SCENARIOS[0];
  const checkedCount = scenario.items.filter((it) => state.checked[it.id]).length;
  const totalCount = scenario.items.length;
  const completedCount = DEMO_SCENARIOS.filter((d) => state.completed[d.id]).length;
  const isLast = state.activeIndex === DEMO_SCENARIOS.length - 1;
  const nextScenario = !isLast ? DEMO_SCENARIOS[state.activeIndex + 1] : null;

  function beginDrag(ev: React.PointerEvent<HTMLDivElement>) {
    if ((ev.target as HTMLElement).closest("button, select, a, input, label")) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = {
      startX: ev.clientX,
      startY: ev.clientY,
      origLeft: rect.left,
      origTop: rect.top,
    };
  }

  function toggleItem(itemId: string) {
    setState((prev) => ({
      ...prev,
      checked: { ...prev.checked, [itemId]: !prev.checked[itemId] },
    }));
  }

  function completeCurrentDemo() {
    setState((prev) => {
      const nextChecked = { ...prev.checked };
      for (const item of scenario.items) {
        nextChecked[item.id] = true;
      }
      const nextCompleted = { ...prev.completed, [scenario.id]: true };
      const atEnd = prev.activeIndex >= DEMO_SCENARIOS.length - 1;
      return {
        ...prev,
        checked: nextChecked,
        completed: nextCompleted,
        activeIndex: atEnd ? prev.activeIndex : prev.activeIndex + 1,
        allDone: atEnd,
      };
    });
  }

  function selectDemo(index: number) {
    const safeIdx = Math.max(0, Math.min(DEMO_SCENARIOS.length - 1, index));
    setState((prev) => ({ ...prev, activeIndex: safeIdx, allDone: false }));
  }

  function resetDemo() {
    setState((prev) => ({
      ...DEFAULT_STATE,
      pos: prev.pos,
    }));
  }

  const floatStyle: React.CSSProperties | undefined = state.pos && !state.collapsed
    ? { left: `${state.pos.left}px`, top: `${state.pos.top}px`, right: "auto", bottom: "auto" }
    : undefined;

  if (state.collapsed) {
    return (
      <aside className="demo-floater-pill-wrap" aria-label="Demo checklist overlay">
        <button
          type="button"
          className="demo-floater-pill"
          onClick={() => setState((prev) => ({ ...prev, collapsed: false }))}
        >
          <ListChecks aria-hidden="true" />
          <strong>{state.allDone ? "DEM-01..08" : scenario.id}</strong>
          <span>{state.allDone ? `${DEMO_SCENARIOS.length}/${DEMO_SCENARIOS.length} done` : `${checkedCount}/${totalCount}`}</span>
        </button>
      </aside>
    );
  }

  return (
    <aside
      ref={cardRef}
      className="demo-floater"
      style={floatStyle}
      aria-label="Live RFP Demo Script Tracker"
    >
      <div className="demo-floater-head" onPointerDown={beginDrag} title="Drag to reposition">
        <span className="demo-floater-drag">
          <GripVertical aria-hidden="true" />
          <span className="demo-floater-badge">{scenario.id}</span>
          <span className="demo-floater-meta">{scenario.duration} · {scenario.weight}</span>
        </span>
        <div className="demo-floater-controls">
          <button
            type="button"
            className="demo-floater-iconbtn"
            aria-label="Previous demo"
            disabled={state.activeIndex === 0}
            onClick={() => selectDemo(state.activeIndex - 1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <select
            aria-label="Jump to demo scenario"
            className="demo-floater-select"
            value={state.activeIndex}
            onChange={(e) => selectDemo(Number(e.target.value))}
          >
            {DEMO_SCENARIOS.map((d, i) => (
              <option key={d.id} value={i}>
                {state.completed[d.id] ? `✓ ${d.id}` : d.id}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="demo-floater-iconbtn"
            aria-label="Next demo"
            disabled={isLast}
            onClick={() => selectDemo(state.activeIndex + 1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
          <button
            type="button"
            className="demo-floater-iconbtn"
            aria-label="Minimize demo floater"
            onClick={() => setState((prev) => ({ ...prev, collapsed: true }))}
          >
            <Minimize2 aria-hidden="true" />
          </button>
        </div>
      </div>

      {state.allDone ? (
        <div className="demo-floater-body demo-floater-done">
          <CheckCircle2 aria-hidden="true" />
          <div>
            <strong>All {DEMO_SCENARIOS.length} RFP Demo Scenarios Complete</strong>
            <p>
              Completed {completedCount} of {DEMO_SCENARIOS.length} blocks (DEM-01 through DEM-08). Use the switcher above to revisit any scenario or reset for the next panel.
            </p>
          </div>
          <div className="demo-floater-foot">
            <button type="button" className="demo-floater-btn-secondary" onClick={() => selectDemo(0)}>
              Review from DEM-01
            </button>
            <button type="button" className="demo-floater-btn-primary" onClick={resetDemo}>
              <RotateCcw aria-hidden="true" /> Reset Demo
            </button>
          </div>
        </div>
      ) : (
        <div className="demo-floater-body">
          <div className="demo-floater-sub">
            <strong className="demo-floater-title">{scenario.title}</strong>
            <div className="demo-floater-progress-row">
              <span>{checkedCount} of {totalCount} items</span>
              <span>Overall {completedCount}/{DEMO_SCENARIOS.length}</span>
            </div>
            <div className="demo-floater-bar" aria-hidden="true">
              <span style={{ width: `${Math.round((checkedCount / totalCount) * 100)}%` }} />
            </div>
            <p className="demo-floater-roles">
              <strong>Flow:</strong> {scenario.rolesHint} <span className="demo-floater-you">(now: {currentRole})</span>
            </p>
          </div>

          <ul className="demo-floater-list">
            {scenario.items.map((item) => {
              const isChecked = Boolean(state.checked[item.id]);
              const canJump = item.screen && allowedScreens.includes(item.screen) && screenSlugs[item.screen];
              return (
                <li key={item.id} className={isChecked ? "is-checked" : undefined}>
                  <label>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleItem(item.id)}
                    />
                    <span>{item.label}</span>
                  </label>
                  {item.screen && (
                    canJump ? (
                      <Link href={`/${screenSlugs[item.screen]}`} className="demo-floater-screen-link" title={`Open ${item.screen}`}>
                        {item.screen}
                      </Link>
                    ) : (
                      <span className="demo-floater-screen-tag" title="Switch role in top bar to open this screen">
                        {item.screen}
                      </span>
                    )
                  )}
                </li>
              );
            })}
          </ul>

          <div className="demo-floater-foot">
            <button type="button" className="demo-floater-btn-reset" onClick={resetDemo} title="Clear all checkboxes and return to DEM-01">
              <RotateCcw aria-hidden="true" /> Reset
            </button>
            <button type="button" className="demo-floater-btn-primary" onClick={completeCurrentDemo}>
              {nextScenario ? `Complete ${scenario.id} -> ${nextScenario.id}` : `Complete ${scenario.id}`}
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
