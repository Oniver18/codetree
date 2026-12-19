import {
  createContext, forwardRef, useCallback, useContext, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState,
  type ReactNode,
} from 'react';
import { animate, motion, useMotionTemplate, useMotionValue, useTransform } from 'framer-motion';
import { Maximize2, Minus, Plus } from 'lucide-react';

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
export interface Camera {
  x: number;
  y: number;
  k: number;
}
export interface CanvasHandle {
  /** Center the view on a world point. */
  focus(wx: number, wy: number, k?: number, instant?: boolean): Promise<void>;
  fit(instant?: boolean): void;
  camera(): Camera;
  /** World point at the screen center. */
  center(): { x: number; y: number; k: number };
}

const MIN_K = 0.3;
const MAX_K = 2.2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const DragContext = createContext<{ wasDrag: () => boolean }>({ wasDrag: () => false });
/** Nodes call this in onClick so a drag that ends on a node doesn't open it. */
export const useWasDrag = () => useContext(DragContext).wasDrag;

interface Props {
  bounds: Bounds;
  children: ReactNode;
  /** Initial camera. Defaults to fitting the bounds. */
  initial?: { x: number; y: number; k: number };
  padding?: { top: number; right: number; bottom: number; left: number };
}

export const Canvas = forwardRef<CanvasHandle, Props>(function Canvas({ bounds, children, initial, padding }, ref) {
  const wrap = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const k = useMotionValue(1);
  const [dragging, setDragging] = useState(false);
  const dragFlag = useRef(false);
  const anims = useRef<{ stop(): void }[]>([]);
  const pad = padding ?? { top: 90, right: 40, bottom: 60, left: 40 };

  const stop = () => {
    anims.current.forEach((a) => a.stop());
    anims.current = [];
  };

  const size = () => {
    const r = wrap.current?.getBoundingClientRect();
    return { w: r?.width || 800, h: r?.height || 600 };
  };

  const focus = useCallback(
    (wx: number, wy: number, kk = k.get(), instant = false) => {
      stop();
      const { w, h } = size();
      const tk = clamp(kk, MIN_K, MAX_K);
      // Center in the area below the header.
      const cx = pad.left + (w - pad.left - pad.right) / 2;
      const cy = pad.top + (h - pad.top - pad.bottom) / 2;
      const tx = cx - wx * tk;
      const ty = cy - wy * tk;
      if (instant) {
        x.set(tx);
        y.set(ty);
        k.set(tk);
        return Promise.resolve();
      }
      const opts = { duration: 0.75, ease: [0.22, 1, 0.36, 1] as const };
      anims.current = [animate(x, tx, opts), animate(y, ty, opts), animate(k, tk, opts)];
      return Promise.all(anims.current).then(() => undefined);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pad.left, pad.right, pad.top, pad.bottom],
  );

  const fit = useCallback(
    (instant = false) => {
      const { w, h } = size();
      const bw = bounds.maxX - bounds.minX;
      const bh = bounds.maxY - bounds.minY;
      const kk = clamp(Math.min((w - pad.left - pad.right) / bw, (h - pad.top - pad.bottom) / bh, 1.05), MIN_K, MAX_K);
      focus((bounds.minX + bounds.maxX) / 2, (bounds.minY + bounds.maxY) / 2, kk, instant);
    },
    [bounds, focus, pad.left, pad.right, pad.top, pad.bottom],
  );

  useImperativeHandle(ref, () => ({
    focus,
    fit,
    camera: () => ({ x: x.get(), y: y.get(), k: k.get() }),
    center: () => {
      const { w, h } = size();
      const cx = pad.left + (w - pad.left - pad.right) / 2;
      const cy = pad.top + (h - pad.top - pad.bottom) / 2;
      return { x: (cx - x.get()) / k.get(), y: (cy - y.get()) / k.get(), k: k.get() };
    },
  }));

  useLayoutEffect(() => {
    if (initial) focus(initial.x, initial.y, initial.k, true);
    else fit(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const zoomAt = (sx: number, sy: number, factor: number) => {
    stop();
    const k0 = k.get();
    const k1 = clamp(k0 * factor, MIN_K, MAX_K);
    const wx = (sx - x.get()) / k0;
    const wy = (sy - y.get()) / k0;
    x.set(sx - wx * k1);
    y.set(sy - wy * k1);
    k.set(k1);
  };

  // Wheel: pinch / ctrl+wheel / mouse wheel zooms, trackpad scroll pans.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const sx = e.clientX - r.left;
      const sy = e.clientY - r.top;
      const mouseLike = e.deltaMode !== 0 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 40 && Number.isInteger(e.deltaY));
      if (e.ctrlKey || e.metaKey) zoomAt(sx, sy, Math.exp(-e.deltaY * 0.01));
      else if (mouseLike) zoomAt(sx, sy, Math.exp(-Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) * 0.0022));
      else {
        stop();
        x.set(x.get() - e.deltaX);
        y.set(y.get() - e.deltaY);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pointer drag + pinch.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ moved: false, sx: 0, sy: 0, ox: 0, oy: 0, dist: 0, k0: 1, mx: 0, my: 0 });

  const begin = () => {
    const pts = [...pointers.current.values()];
    const g = gesture.current;
    g.ox = x.get();
    g.oy = y.get();
    g.k0 = k.get();
    if (pts.length === 1) {
      g.sx = pts[0].x;
      g.sy = pts[0].y;
    } else if (pts.length >= 2) {
      g.dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      g.mx = (pts[0].x + pts[1].x) / 2;
      g.my = (pts[0].y + pts[1].y) / 2;
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    stop();
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) gesture.current.moved = false;
    begin();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    const pts = [...pointers.current.values()];
    if (pts.length === 1) {
      const dx = pts[0].x - g.sx;
      const dy = pts[0].y - g.sy;
      if (!g.moved && Math.hypot(dx, dy) > 5) {
        g.moved = true;
        setDragging(true);
        try {
          wrap.current?.setPointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
      }
      if (g.moved) {
        x.set(g.ox + dx);
        y.set(g.oy + dy);
      }
    } else if (pts.length >= 2) {
      g.moved = true;
      const r = wrap.current!.getBoundingClientRect();
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mx = (pts[0].x + pts[1].x) / 2;
      const my = (pts[0].y + pts[1].y) / 2;
      const k1 = clamp(g.k0 * (dist / (g.dist || 1)), MIN_K, MAX_K);
      const wx = (g.mx - r.left - g.ox) / g.k0;
      const wy = (g.my - r.top - g.oy) / g.k0;
      x.set(mx - r.left - wx * k1);
      y.set(my - r.top - wy * k1);
      k.set(k1);
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    if (gesture.current.moved) {
      dragFlag.current = true;
      setTimeout(() => (dragFlag.current = false), 0);
    }
    if (pointers.current.size === 0) setDragging(false);
    else begin();
  };

  const zoomButton = (factor: number) => {
    const { w, h } = size();
    const k0 = k.get();
    const k1 = clamp(k0 * factor, MIN_K, MAX_K);
    const wx = (w / 2 - x.get()) / k0;
    const wy = (h / 2 - y.get()) / k0;
    const opts = { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const };
    stop();
    anims.current = [animate(x, w / 2 - wx * k1, opts), animate(y, h / 2 - wy * k1, opts), animate(k, k1, opts)];
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== wrap.current) return;
    const step = 60;
    if (e.key === '+' || e.key === '=') zoomButton(1.25);
    else if (e.key === '-') zoomButton(0.8);
    else if (e.key === 'ArrowLeft') x.set(x.get() + step);
    else if (e.key === 'ArrowRight') x.set(x.get() - step);
    else if (e.key === 'ArrowUp') y.set(y.get() + step);
    else if (e.key === 'ArrowDown') y.set(y.get() - step);
    else if (e.key === '0') fit();
    else return;
    e.preventDefault();
  };

  const grid = useTransform(k, (v) => `${26 * v}px ${26 * v}px`);
  const bgPos = useMotionTemplate`${x}px ${y}px`;

  return (
    <DragContext.Provider value={{ wasDrag: () => dragFlag.current }}>
      <div
        ref={wrap}
        className={`canvas${dragging ? ' dragging' : ''}`}
        tabIndex={0}
        aria-label="Skill tree map. Drag to move, scroll or pinch to zoom, arrow keys to pan."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <motion.div className="canvas-bg" style={{ backgroundSize: grid, backgroundPosition: bgPos }} />
        <motion.div className="canvas-world" style={{ x, y, scale: k, originX: 0, originY: 0 }}>
          {children}
        </motion.div>
        <div className="canvas-vignette" />
      </div>
      <div className="canvas-controls">
        <button className="icon-btn" onClick={() => zoomButton(1.25)} aria-label="Zoom in" title="Zoom in">
          <Plus size={18} />
        </button>
        <button className="icon-btn" onClick={() => zoomButton(0.8)} aria-label="Zoom out" title="Zoom out">
          <Minus size={18} />
        </button>
        <button className="icon-btn" onClick={() => fit()} aria-label="Fit to screen" title="Fit to screen">
          <Maximize2 size={16} />
        </button>
      </div>
      <div className="canvas-hint">Drag to explore · Scroll or pinch to zoom</div>
    </DragContext.Provider>
  );
});
