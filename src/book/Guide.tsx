import { useEffect, useMemo, useRef, useState } from 'react';
import { RichText } from '../components/RichText';

export interface GuideStep { title: string; text: string }

/** 글을 읽고 그림을 볼 시간(초) */
const stay = (s: GuideStep) => Math.max(5, 2.5 + s.text.replace(/[*$\\]/g, '').length * 0.085);

/**
 * 그림을 차례로 짚어 주는 띠. 단계를 넘기면 그림이 그 장면으로 바뀐다. '이어 보기'를 누르면 영상처럼 저절로 넘어간다.
 * own 은 막대나 단추로 값을 직접 바꾼 상태다. 장면의 글이 그림과 어긋나므로 글을 감추고 되돌리는 단추를 보인다.
 */
export function Guide({ steps, at, onGo, own = false }: { steps: readonly GuideStep[]; at: number; onGo: (i: number) => void; own?: boolean }) {
  const s = steps[at];
  const last = at === steps.length - 1;
  const [auto, setAuto] = useState(false);
  const go = useRef(onGo);
  go.current = onGo;
  useEffect(() => {
    if (!auto) return;
    const id = setTimeout(() => { if (last) setAuto(false); else go.current(at + 1); }, stay(s) * 1000);
    return () => clearTimeout(id);
  }, [auto, at, last, s]);
  useEffect(() => { if (own) setAuto(false); }, [own]);
  const step = (i: number) => { setAuto(false); onGo(i); };
  return (
    <div className="guide">
      {auto && <i key={at} className="guide-run" style={{ animationDuration: `${stay(s)}s` }} />}
      <div className="guide-head">
        <button type="button" aria-label="앞 장면" disabled={at === 0} onClick={() => step(at - 1)}>‹</button>
        <strong><small>{at + 1}/{steps.length}</small> {own ? '직접 바꾼 그림' : s.title}</strong>
        <button type="button" aria-label="다음 장면" className="next" disabled={last} onClick={() => step(at + 1)}>›</button>
      </div>
      <p aria-live="polite">{own ? '값을 바꾸었으므로 이 장면의 설명은 감추었다. 되돌리면 다시 나온다.' : <RichText text={s.text} />}</p>
      {own ? <button type="button" className="guide-auto" onClick={() => step(at)}>이 장면으로 되돌리기</button> : (
        <button type="button" className="guide-auto" aria-pressed={auto} onClick={() => { if (!auto && last) onGo(0); setAuto(!auto); }}>
          {auto ? '멈춤' : last ? '처음부터 이어 보기' : '이어 보기'}
        </button>
      )}
    </div>
  );
}
export function useGuide(n: number) { const [at, set] = useState(0); return [at, (i: number) => set(Math.min(n - 1, Math.max(0, i)))] as const; }

/**
 * 장면마다 정해 둔 값(p)에 손으로 바꾼 값을 얹는다. 장면을 넘기면 바꾼 값은 지워진다.
 *   const { step, p, change, guide } = useGuided(STEPS);
 *   <Stage params={p} view={step.view} … />  <Slider value={p.r} onChange={(r) => change({ r })} … />  <Guide {...guide} />
 */
export function useGuided<S extends GuideStep & { p: object }>(steps: readonly S[]) {
  const [at, go] = useGuide(steps.length);
  const [mine, setMine] = useState<Partial<S['p']>>({});
  const step = steps[at];
  const p = useMemo<S['p']>(() => ({ ...step.p, ...mine }), [step, mine]);
  const own = (Object.keys(mine) as (keyof S['p'])[]).some((k) => JSON.stringify(mine[k]) !== JSON.stringify(step.p[k as keyof typeof step.p]));
  return { step, p, change: (v: Partial<S['p']>) => setMine((m) => ({ ...m, ...v })), guide: { steps, at, own, onGo: (i: number) => { setMine({}); go(i); } } };
}
