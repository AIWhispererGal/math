import type { PointerEvent as ReactPointerEvent } from "react";
import { placeInfo } from "../game/places";
import type { Dot, Group } from "../game/solver";

const COL_W = 118;
const FENCE_W = 36;
const PAD = 16;
const ANSWER_Y = 8;
const ANSWER_H = 58;
const LABEL_Y = 72;
const DOT_TOP = 108;

type Slot = { type: "col"; place: number } | { type: "fence" };

function metrics(n: number) {
  if (n <= 1) return { cols: 1, r: 15, gap: 38 };
  if (n <= 4) return { cols: 1, r: 13, gap: 32 };
  if (n <= 8) return { cols: 2, r: 11, gap: 28 };
  if (n <= 15) return { cols: 3, r: 8, gap: 20 };
  return { cols: 4, r: 6.5, gap: 16 };
}

function makeSlots(places: number[], showFence: boolean): Slot[] {
  const out: Slot[] = [];
  let fenced = false;
  for (const p of places) {
    if (showFence && p < 0 && !fenced) {
      out.push({ type: "fence" });
      fenced = true;
    }
    out.push({ type: "col", place: p });
  }
  return out;
}

export function DotBoard({
  places,
  dots,
  groups,
  answers,
  answerPlaces,
  showFence,
  fenceOn,
  activePlace,
  glowPlace,
  glowFence,
  glowDigit,
  trade,
  freshIds,
  highlightUnused,
  onZone,
  onDotDown,
}: {
  places: number[];
  dots: Dot[];
  groups: Group[];
  answers: Record<number, number | undefined>;
  answerPlaces: number[];
  showFence: boolean;
  fenceOn: boolean;
  activePlace: number | null;
  glowPlace: number | null;
  glowFence: boolean;
  glowDigit: number | null;
  trade: { from: number; to: number; count: number } | null;
  freshIds: string[];
  highlightUnused: boolean;
  onZone: (kind: string, extra?: Record<string, string>) => void;
  onDotDown: (e: ReactPointerEvent, place: number) => void;
}) {
  const slots = makeSlots(places, showFence);
  const width = PAD * 2 + slots.reduce((sum, s) => sum + (s.type === "fence" ? FENCE_W : COL_W), 0);
  const fresh = new Set(freshIds);

  const colX = new Map<number, number>();
  let cursor = PAD;
  let fenceX = 0;
  for (const slot of slots) {
    if (slot.type === "fence") {
      fenceX = cursor;
      cursor += FENCE_W;
    } else {
      colX.set(slot.place, cursor);
      cursor += COL_W;
    }
  }

  const pos = new Map<string, { x: number; y: number; r: number }>();
  let maxBottom = DOT_TOP + 36;
  for (const place of places) {
    const list = dots.filter((d) => d.place === place);
    const { cols, r, gap } = metrics(list.length || 1);
    const gridW = Math.max(1, Math.min(cols, Math.max(list.length, 1))) * gap;
    const x0 = (colX.get(place) ?? 0) + (COL_W - gridW) / 2 + gap / 2;
    list.forEach((d, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = x0 + col * gap;
      const y = DOT_TOP + row * gap;
      pos.set(d.id, { x, y, r });
      maxBottom = Math.max(maxBottom, y + r + 8);
    });
    if (!list.length) maxBottom = Math.max(maxBottom, DOT_TOP + 28);
  }
  const height = maxBottom + 28;

  const groupOf = new Map<string, Group>();
  for (const g of groups) for (const id of g.dotIds) groupOf.set(id, g);

  return (
    <div className="board-scroll">
      <svg className="dot-board" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {places.map((place) => {
          const info = placeInfo(place);
          const x = colX.get(place) ?? 0;
          const on = activePlace === place;
          const glow = glowPlace === place;
          return (
            <g key={`bg-${place}`}>
              <rect
                x={x + 6}
                y={LABEL_Y - 4}
                width={COL_W - 12}
                height={height - LABEL_Y - 6}
                rx="16"
                fill={info.soft}
                stroke={glow || on ? info.color : "#E7D7C3"}
                strokeWidth={glow ? 4 : 2}
                className={glow ? "pulse-stroke" : undefined}
              />
            </g>
          );
        })}

        <g style={{ pointerEvents: "none" }}>
          {groups.map((g) => {
            const info = placeInfo(g.qPlace);
            const pts = g.dotIds
              .map((id) => pos.get(id))
              .filter((p): p is { x: number; y: number; r: number } => Boolean(p))
              .sort((a, b) => a.x - b.x || a.y - b.y);
            if (!pts.length) return null;
            const d =
              pts.length === 1
                ? `M ${pts[0].x - 10} ${pts[0].y} a 10 10 0 1 0 0.1 0`
                : pts.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ");
            return (
              <path
                key={g.id}
                d={d}
                fill="none"
                stroke={info.color}
                strokeWidth={pts[0].r > 10 ? 7 : 5}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.9}
                className="draw-line"
              />
            );
          })}
        </g>

        {showFence && (
          <g data-drop="fence" onClick={() => onZone("fence")}>
            <rect
              x={fenceX + 8}
              y={LABEL_Y}
              width={FENCE_W - 16}
              height={height - LABEL_Y - 16}
              rx="6"
              fill={fenceOn ? "#F5B942" : "#FFF4D2"}
              stroke={glowFence ? "#241B2F" : "#C9891A"}
              strokeWidth={glowFence ? 4 : 2}
              strokeDasharray={fenceOn ? undefined : "4 4"}
              className={glowFence ? "pulse-stroke" : undefined}
            />
            <text x={fenceX + FENCE_W / 2} y={LABEL_Y - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill="#8A5A10">
              {fenceOn ? "fence" : "drop"}
            </text>
          </g>
        )}

        {places.map((place) => {
          const info = placeInfo(place);
          const x = colX.get(place) ?? 0;
          const digit = answers[place];
          const glowBox = glowDigit === place;
          const list = dots.filter((d) => d.place === place);
          return (
            <g key={place} data-drop="column" data-place={place} onClick={() => onZone("column", { place: String(place) })}>
              <rect x={x + 6} y={LABEL_Y - 4} width={COL_W - 12} height={height - LABEL_Y - 6} rx="16" fill="transparent" />
              <text x={x + COL_W / 2} y={LABEL_Y + 14} textAnchor="middle" fontSize="12" fontWeight="800" fill={info.ink}>
                {info.short}
              </text>
              {answerPlaces.includes(place) && (
              <g
                data-drop="digit"
                data-place={place}
                onClick={(e) => {
                  e.stopPropagation();
                  onZone("digit", { place: String(place) });
                }}
              >
                <rect
                  x={x + 22}
                  y={ANSWER_Y}
                  width={74}
                  height={ANSWER_H}
                  rx="14"
                  fill={digit === undefined ? "#FFF" : info.soft}
                  stroke={glowBox ? info.color : "#241B2F"}
                  strokeWidth={glowBox ? 4 : 2.5}
                  className={glowBox ? "pulse-stroke" : undefined}
                />
                <text
                  x={x + 59}
                  y={ANSWER_Y + 38}
                  textAnchor="middle"
                  fontSize="28"
                  fontWeight="700"
                  fill={info.ink}
                  style={{ fontFamily: "Fredoka, Nunito, sans-serif" }}
                >
                  {digit === undefined ? "" : digit}
                </text>
              </g>
              )}
              {list.map((d) => {
                const p = pos.get(d.id);
                if (!p) return null;
                const g = groupOf.get(d.id);
                const stroke = g ? placeInfo(g.qPlace).color : "#241B2F";
                const unusedHot = highlightUnused && !d.used;
                return (
                  <circle
                    key={d.id}
                    cx={p.x}
                    cy={p.y}
                    r={p.r}
                    fill={d.used ? "#FFFDF8" : info.color}
                    stroke={unusedHot ? "#241B2F" : stroke}
                    strokeWidth={d.used ? 3.5 : 2.2}
                    className={`${fresh.has(d.id) ? "dot-pop" : ""} ${unusedHot ? "dot-wiggle" : ""}`}
                    style={{ touchAction: "none" }}
                    onPointerDown={(e) => onDotDown(e, place)}
                  />
                );
              })}
              <text x={x + COL_W / 2} y={height - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill={info.ink}>
                {list.length} dot{list.length === 1 ? "" : "s"}
              </text>
            </g>
          );
        })}

        {trade && colX.has(trade.from) && colX.has(trade.to) && (
          <g
            data-drop="trade"
            data-from={trade.from}
            data-to={trade.to}
            onClick={(e) => {
              e.stopPropagation();
              onZone("trade", { from: String(trade.from), to: String(trade.to) });
            }}
          >
            <rect
              x={((colX.get(trade.from) ?? 0) + COL_W + (colX.get(trade.to) ?? 0)) / 2 - 18}
              y={DOT_TOP - 8}
              width="36"
              height="36"
              rx="18"
              fill="#FFC857"
              stroke="#241B2F"
              strokeWidth="2.5"
              className="pulse-stroke"
            />
            <text
              x={((colX.get(trade.from) ?? 0) + COL_W + (colX.get(trade.to) ?? 0)) / 2}
              y={DOT_TOP + 16}
              textAnchor="middle"
              fontSize="16"
              fontWeight="800"
            >
              →
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
