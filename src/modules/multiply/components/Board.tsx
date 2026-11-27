import type { Ref } from "react";
import { DOT, LINE, layout, type ColorKey, type Counts, type Place, type Task, type Zone } from "../game";

interface Props {
  svgRef: Ref<SVGSVGElement>;
  task: Task;
  top: Counts;
  side: Counts;
  building: boolean;
  hot: Zone | null;
  armed: boolean;
  active: ColorKey | null;
  zoom: boolean;
  columnsView: boolean;
  tapped: Set<string>;
  onDot: (id: string, c: ColorKey) => void;
  onRemove: (z: Zone, p: Place) => void;
  onZone: (z: Zone) => void;
}

const INK = "#1f2a44";

/* Diamond view: rotate the whole grid 45° counter-clockwise about the
   board center, scaled to fit. Top corner tips LEFT, so hundreds land
   on the left point, ones on the right point, and the middle places
   stack in vertical columns between them. */
const C = 359;
const K = 0.68;
const Q = Math.SQRT1_2;
const rot = (x: number, y: number) => ({
  x: C + K * Q * (x - C + (y - C)),
  y: C + K * Q * (-(x - C) + (y - C)),
});
const ROT_TF = `translate(${C} ${C}) scale(${K}) rotate(-45) translate(${-C} ${-C})`;

export default function Board(p: Props) {
  const { task, building, active, tapped, columnsView } = p;
  const loose = task.kind === "dots";
  const lay = loose
    ? layout(
        { thousands: 0, hundreds: 0, tens: 0, ones: task.a },
        { thousands: 0, hundreds: 0, tens: 0, ones: task.b }
      )
    : layout(p.top, p.side);
  const rotated = columnsView && !loose;

  // Zoom in on the dots of the color being counted
  // (in rotated view, zoom targets the rotated positions)
  let tf = "translate(0px, 0px) scale(1)";
  const focus = active ? lay.dots.filter((d) => d.color === active) : [];
  if (p.zoom && focus.length) {
    const pts = focus.map((d) => (rotated ? rot(d.x, d.y) : { x: d.x, y: d.y }));
    const xs = pts.map((q) => q.x),
      ys = pts.map((q) => q.y);
    const x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys);
    const s = Math.min(600 / (x1 - x0 + 130), 600 / (y1 - y0 + 130), 2.8);
    tf = `translate(${300 - ((x0 + x1) / 2) * s}px, ${300 - ((y0 + y1) / 2) * s}px) scale(${s})`;
  }

  const canTop = building && !task.preTop;
  const canSide = building && task.kind === "multiply";
  const zoneStyle = (on: boolean, z: Zone) => ({
    fill: p.hot === z ? "#fde68a" : on ? "#fffbeb" : "#f8fafc",
    stroke: p.hot === z ? "#d97706" : on ? "#f59e0b" : "#e2e8f0",
    strokeWidth: p.hot === z ? 5 : 3,
    strokeDasharray: on ? "10 8" : undefined,
    cursor: on && p.armed ? "pointer" : "default",
  });

  // Column bands in diamond view: group dots by place color, sort by
  // rotated x. Straight vertical slices only work when the bands are
  // truly separated (wide group spacing + small digits).
  interface Band {
    color: ColorKey;
    mean: number;
    min: number;
    max: number;
  }
  let bands: Band[] = [];
  if (rotated && lay.dots.length > 0) {
    const by = new Map<ColorKey, number[]>();
    lay.dots.forEach((d) => {
      const arr = by.get(d.color) ?? [];
      arr.push(rot(d.x, d.y).x);
      by.set(d.color, arr);
    });
    bands = [...by.entries()]
      .map(([color, xs]) => ({
        color,
        mean: xs.reduce((s, v) => s + v, 0) / xs.length,
        min: Math.min(...xs),
        max: Math.max(...xs),
      }))
      .sort((a, b) => a.mean - b.mean);
  }
  const sliced = bands.length > 0 && bands.every((b, i) => i === 0 || bands[i - 1].max + 6 < b.min);
  const dividers = sliced ? bands.slice(1).map((b, i) => (bands[i].max + b.min) / 2) : [];

  const linesAndDots = (
        <g transform={rotated ? ROT_TF : undefined}>
      {!loose && (
        <g style={{ opacity: active ? 0.4 : 1, transition: "opacity 400ms" }}>
          {/* Dashed placeholder lines for zero places: they hold the column
              position so place values line up in the diamond slices. */}
          {lay.vg.map((g, i) => (
            <line key={`vg${i}`} x1={g.x} x2={g.x} y1={134} y2={584} stroke={LINE[g.place].color} strokeWidth={5} strokeDasharray="7 9" opacity={0.5} strokeLinecap="round" />
          ))}
          {lay.hg.map((g, i) => (
            <line key={`hg${i}`} y1={g.y} y2={g.y} x1={134} x2={584} stroke={LINE[g.place].color} strokeWidth={5} strokeDasharray="7 9" opacity={0.5} strokeLinecap="round" />
          ))}
          {lay.v.map((l, i) => (
            <g key={`v${i}`} onClick={() => canTop && p.onRemove("top", l.place)} style={{ cursor: canTop ? "pointer" : "default" }}>
              <line x1={l.x} x2={l.x} y1={134} y2={584} stroke="transparent" strokeWidth={24} />
              <line x1={l.x} x2={l.x} y1={134} y2={584} stroke={LINE[l.place].color} strokeWidth={9} strokeLinecap="round" className="pop" />
            </g>
          ))}
          {lay.h.map((l, i) => (
            <g key={`h${i}`} onClick={() => canSide && p.onRemove("side", l.place)} style={{ cursor: canSide ? "pointer" : "default" }}>
              <line y1={l.y} y2={l.y} x1={134} x2={584} stroke="transparent" strokeWidth={24} />
              <line y1={l.y} y2={l.y} x1={134} x2={584} stroke={LINE[l.place].color} strokeWidth={9} strokeLinecap="round" className="pop" />
            </g>
          ))}
        </g>
      )}
      {lay.dots.map((d) => {
        const mine = active === d.color;
        const hit = tapped.has(d.id);
        return (
          <g
            key={d.id}
            onClick={() => p.onDot(d.id, d.color)}
            style={{
              cursor: mine ? "pointer" : "default",
              opacity: active && !mine ? 0.12 : 1,
              transition: "opacity 400ms",
            }}
          >
            <circle cx={d.x} cy={d.y} r={lay.r + 9} fill="transparent" />
            <circle cx={d.x} cy={d.y} r={lay.r} fill={DOT[d.color].color} stroke={hit ? INK : "#fff"} strokeWidth={hit ? 3.5 : 3} />
            {hit && (
              <path
                d={`M ${d.x - lay.r * 0.45} ${d.y} l ${lay.r * 0.32} ${lay.r * 0.34} l ${lay.r * 0.6} ${-lay.r * 0.7}`}
                fill="none"
                stroke="#fff"
                strokeWidth={lay.r * 0.26}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        );
      })}
    </g>
  );

  return (
    <svg ref={p.svgRef} viewBox="0 0 600 600" className="block h-full w-full select-none" role="img" aria-label="Multiplication board">
      <defs>
        <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
          <circle cx="15" cy="15" r="1.4" fill="#e2e8f0" />
        </pattern>
      </defs>
      <rect width="600" height="600" fill="url(#grid)" />
      <g style={{ transform: tf, transformOrigin: "0px 0px", transition: "transform 700ms cubic-bezier(.3,.9,.3,1)" }}>
        {!loose && (
          <>
            <rect x={135} y={14} width={445} height={104} rx={22} {...zoneStyle(canTop, "top")} onClick={() => canTop && p.onZone("top")} />
            <text x={357} y={40} textAnchor="middle" fontSize={15} fontWeight={800} fill="#94a3b8" letterSpacing={2}>
              TOP · STANDING LINES
            </text>
            <text x={357} y={100} textAnchor="middle" fontSize={task.a >= 100 ? 46 : 56} fontWeight={800} fill={INK} className="font-display">
              {task.a}
            </text>
            {task.kind === "multiply" && (
              <>
                <rect x={14} y={135} width={104} height={445} rx={22} {...zoneStyle(canSide, "side")} onClick={() => canSide && p.onZone("side")} />
                <text x={66} y={300} textAnchor="middle" fontSize={15} fontWeight={800} fill="#94a3b8" letterSpacing={2}>
                  SIDE
                </text>
                <text x={66} y={372} textAnchor="middle" fontSize={task.b >= 100 ? 46 : 56} fontWeight={800} fill={INK} className="font-display">
                  {task.b}
                </text>
                <text x={66} y={408} textAnchor="middle" fontSize={15} fontWeight={800} fill="#94a3b8" letterSpacing={2}>
                  LYING
                </text>
                <text x={66} y={90} textAnchor="middle" fontSize={54} fontWeight={800} fill="#cbd5e1">
                  ×
                </text>
              </>
            )}
          </>
        )}

        {/* Straight vertical slices + labels in diamond view */}
        {rotated && !active && sliced && (
          <g className="pop pointer-events-none">
            {dividers.map((x, i) => (
              <line key={i} x1={x} y1={150} x2={x} y2={570} stroke="#94a3b8" strokeWidth={2.5} strokeDasharray="6 5" />
            ))}
            {bands.map((b) => (
              <g key={b.color}>
                <rect x={b.mean - 23} y={577} width={46} height={20} rx={10} fill={DOT[b.color].soft} stroke={DOT[b.color].color} strokeWidth={2} />
                <text x={b.mean} y={591} textAnchor="middle" fontSize={11} fontWeight={800} fill={DOT[b.color].color}>
                  {DOT[b.color].short}
                </text>
              </g>
            ))}
          </g>
        )}
        {rotated && !active && !sliced && lay.dots.length > 0 && (
          <text x={359} y={590} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="#64748b" className="pointer-events-none">
            Groups too close to slice — big digits need times facts!
          </text>
        )}

        {linesAndDots}
      </g>
    </svg>
  );
}
