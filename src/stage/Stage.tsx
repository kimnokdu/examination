import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Clock } from '../motion/clock';
import type { SceneFactory, View } from './types';
import type { StageView } from './engine';

export interface StageProps<P> {
  /** 장면 코드는 그림이 화면 가까이 왔을 때 불러온다 */
  scene: () => Promise<{ default: SceneFactory<P> }>;
  params: P;
  clock?: Clock;
  /** 바뀌면 그 자리로 카메라가 옮겨 간다 */
  view?: View;
  /** 화면 낭독기가 읽을 설명 */
  label: string;
  /** 세로 ÷ 가로 */
  aspect?: number;
  /** 크게 보기에서는 위아래로도 돌리고 두 손가락으로 키운다 */
  big?: boolean;
  children?: ReactNode;
}

/** lost: 장면 코드를 받지 못함(다시 받을 수 있다), none: 이 기기에서 그리지 못함 */
type State = 'wait' | 'ready' | 'lost' | 'none';

/** 한 번이라도 돌려 본 기기에는 '끌어서 돌려 보기' 안내를 더 띄우지 않는다 */
const KNOWN = 'jg-turned';
const known = () => { try { return localStorage.getItem(KNOWN) === '1'; } catch { return false; } };
const learn = () => { try { localStorage.setItem(KNOWN, '1'); } catch { /* 저장할 수 없으면 다음에 또 보여 준다 */ } };

/** 손가락이나 마우스로 돌려 보는 3D 그림. 글 사이에서는 옆으로 끌면 돌아가고, 위아래로 쓸면 글이 넘어간다. */
export function Stage<P>({ scene, params, clock, view, label, aspect = 0.86, big = false, children }: StageProps<P>) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const stage = useRef<StageView<P> | null>(null);
  const latest = useRef({ params, view });
  latest.current = { params, view };
  const [near, setNear] = useState(false);
  const [state, setState] = useState<State>('wait');
  const [turn, setTurn] = useState(0);
  const [moved, setMoved] = useState(false);
  const [hint, setHint] = useState(() => !known());

  // 화면 가까이 오면 만들고, 멀어지면 치운다
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    // 다른 출처의 iframe(아티팩트) 안에서는 root 를 적어야 rootMargin 이 듣는다
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: document, rootMargin: '600px 0px' });
    const seen = new IntersectionObserver(([e]) => { if (stage.current) { stage.current.visible = e.isIntersecting; stage.current.touch(); } });
    io.observe(el); seen.observe(el);
    return () => { io.disconnect(); seen.disconnect(); };
  }, []);

  useEffect(() => {
    if (!near) return;
    let off = false;
    let made: StageView<P> | null = null;
    let ro: ResizeObserver | undefined;
    let mo: MutationObserver | undefined;
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const retheme = () => made?.rebuild();
    const drop = () => { ro?.disconnect(); mo?.disconnect(); dark.removeEventListener('change', retheme); made?.dispose(); made = null; stage.current = null; };
    const fail = () => { setState('none'); drop(); };
    void Promise.all([import('./engine'), scene()]).then(([e, s]) => {
      if (off || !canvas.current || !tags.current || !box.current) return;
      try { made = new e.StageView(canvas.current, tags.current, s.default, latest.current.params, clock, latest.current.view); } catch (err) { console.error(err); fail(); return; }
      stage.current = made;
      made.onFail = fail;
      made.onMoved = (m) => { setMoved(m); if (m) { learn(); setHint(false); } };
      // 화면을 떠날 때는 상자가 먼저 사라지고 이 알림이 그 뒤에 한 번 더 올 수 있다
      const fit = () => { const r = box.current?.getBoundingClientRect(); if (r) made?.resize(r.width, r.height, Math.min(2, window.devicePixelRatio || 1)); };
      fit();
      if (!made) return; // 첫 장을 그리지 못했다
      ro = new ResizeObserver(fit); ro.observe(box.current);
      mo = new MutationObserver(retheme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      dark.addEventListener('change', retheme);
      setState('ready');
    }, () => { if (!off) setState('lost'); });
    return () => { off = true; drop(); setState('wait'); setMoved(false); };
  }, [near, scene, clock, turn]);

  useLayoutEffect(() => { stage.current?.setParams(params); }, [params]);
  useEffect(() => { if (view) { stage.current?.setView(view); setMoved(false); } }, [view]);

  // 끌기: 글 사이에서는 touch-action: pan-y 라서 위아래 쓸기는 브라우저가 가져간다
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const on = new Map<number, { x: number; y: number }>();
    let gap = 0;
    let lastMove = 0;
    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest('button')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      on.set(e.pointerId, { x: e.clientX, y: e.clientY });
      stage.current?.hold();
      if (e.pointerType === 'mouse' || big) el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const p = on.get(e.pointerId);
      if (!p || !stage.current) return;
      const [dx, dy] = [e.clientX - p.x, e.clientY - p.y];
      p.x = e.clientX; p.y = e.clientY; lastMove = e.timeStamp;
      if (on.size >= 2) {
        const [a, b] = [...on.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (gap) stage.current.zoom(gap / Math.max(1, d));
        gap = d;
        return;
      }
      const k = 260 / Math.max(240, el.clientWidth);
      stage.current.turn(-dx * k, e.pointerType === 'mouse' || big ? dy * k : 0);
    };
    const up = (e: PointerEvent) => { if (!on.delete(e.pointerId)) return; gap = 0; if (on.size === 0) stage.current?.release(e.timeStamp - lastMove < 60); };
    const wheel = (e: WheelEvent) => { if (!big && !e.ctrlKey) return; e.preventDefault(); stage.current?.zoom(Math.exp(e.deltaY * 0.001)); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel); };
  }, [big]);

  const key = (e: React.KeyboardEvent) => {
    const s = stage.current; if (!s) return;
    const step: Record<string, () => void> = {
      ArrowLeft: () => s.turn(-10, 0), ArrowRight: () => s.turn(10, 0), ArrowUp: () => s.turn(0, 10), ArrowDown: () => s.turn(0, -10),
      '+': () => s.zoom(0.88), '=': () => s.zoom(0.88), '-': () => s.zoom(1.14), Home: () => s.reset(),
    };
    if (step[e.key]) { e.preventDefault(); step[e.key](); s.hold(); }
  };

  return (
    <div
      ref={box} className={big ? 'stage big' : 'stage'} style={{ '--stage-ratio': aspect } as React.CSSProperties}
      tabIndex={0} role={state === 'lost' ? 'group' : 'img'} aria-label={`${label}. 화살표 키로 돌려 볼 수 있어요.`} onKeyDown={key}
    >
      <canvas ref={canvas} />
      <div ref={tags} className="stage-tags" aria-hidden="true" />
      {state === 'wait' && <span className="stage-note">3D 그림을 불러오는 중</span>}
      {state === 'lost' && (
        <div className="stage-note">
          <p>3D 그림을 받지 못했어요. 인터넷 연결을 확인해 주세요.</p>
          <button type="button" className="btn" onClick={() => setTurn(turn + 1)}>다시 열기</button>
        </div>
      )}
      {state === 'none' && <span className="stage-note">3D 그림을 열지 못했어요. 아래 설명은 그대로 볼 수 있어요.</span>}
      {state === 'ready' && hint && <span className="stage-hint">옆으로 끌면 돌아가요</span>}
      {moved && <button type="button" className="stage-btn reset" onClick={() => stage.current?.reset()}>처음 자리</button>}
      {children}
    </div>
  );
}
