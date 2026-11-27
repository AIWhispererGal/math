import { useState, type PointerEvent as ReactPointerEvent } from "react";

export type Payload =
  | { type: "line"; place: number }
  | { type: "digit"; digit: number }
  | { type: "fence" }
  | { type: "factor"; factor: number }
  | { type: "chip"; value: number }
  | { type: "dot"; place: number }
  | { type: "stack"; from: number; to: number; count: number }
  | { type: "item"; id: string };

export type DropTarget = {
  kind: string;
  place?: number;
  to?: number;
  from?: number;
  slot?: string;
  id?: string;
};

export function readDrop(el: Element | null): DropTarget | null {
  let n: Element | null = el;
  while (n) {
    const ds = (n as HTMLElement).dataset;
    if (ds && ds.drop) {
      return {
        kind: ds.drop,
        place: ds.place !== undefined ? Number(ds.place) : undefined,
        to: ds.to !== undefined ? Number(ds.to) : undefined,
        from: ds.from !== undefined ? Number(ds.from) : undefined,
        slot: ds.slot,
        id: ds.id,
      };
    }
    n = n.parentElement;
  }
  return null;
}

export function usePointerDrag(
  onDrop: (payload: Payload, target: Element | null) => void,
  onTap: (payload: Payload) => void,
) {
  const [ghost, setGhost] = useState<{ x: number; y: number; label: string; color: string } | null>(null);

  function bind(payload: Payload, label: string, color: string) {
    return {
      onPointerDown: (e: ReactPointerEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const sx = e.clientX;
        const sy = e.clientY;
        let moved = false;
        setGhost({ x: sx, y: sy, label, color });
        const move = (ev: PointerEvent) => {
          if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) moved = true;
          setGhost({ x: ev.clientX, y: ev.clientY, label, color });
        };
        const up = (ev: PointerEvent) => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          setGhost(null);
          if (moved) onDrop(payload, document.elementFromPoint(ev.clientX, ev.clientY));
          else onTap(payload);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      },
    };
  }

  return { bind, ghost };
}

export function Ghost({ ghost }: { ghost: { x: number; y: number; label: string; color: string } | null }) {
  if (!ghost) return null;
  return (
    <div className="drag-ghost" style={{ left: ghost.x, top: ghost.y, background: ghost.color }}>
      {ghost.label}
    </div>
  );
}
