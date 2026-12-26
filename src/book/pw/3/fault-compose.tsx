import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Arrow } from '../../../visuals/common/Arrow';
import { polar } from '../../../visuals/common/geom';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { angleDeg, magnitude, type Complex } from '../../cc/1/complex.math';
import { parts, type Three } from '../../cc/1/sequence.math';
import { FigFrame } from '../../FigFrame';
import { KINDS, reactance, type Kind } from './fault-seq.math';

const NAMES = ['a', 'b', 'c'];
const COLORS = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const SETS = ['영상분', '정상분', '역상분'];
/** 이어 붙인 마디의 모양: 영상, 정상, 역상. 회로이론 1-12 와 같다 */
const LINK = [{ color: 'var(--muted)', dash: false }, { color: 'var(--text)', dash: true }, { color: 'var(--muted)', dash: true }];
const DOTS = 'repeating-linear-gradient(90deg, #000 0 2px, transparent 2px 4.5px)';
type What = 'i' | 'v';
const WHAT: readonly { value: What; label: string }[] = [{ value: 'i', label: '전류' }, { value: 'v', label: '전압' }];
/** 위 그림에서 화살표가 뻗을 수 있는 반지름, 아래 그림의 것, 아래 칸의 가장 좁은 폭 */
const [TOP_R, LOW_R, MIN_W] = [46, 72, 76];
const NOTES: Record<Kind, string> = {
  lg: 'a상이 땅에 닿았다. I_b = I_c = 0, V_a = 0이다.',
  ll: 'b상과 c상이 닿았다. I_a = 0, I_b = −I_c, V_b = V_c다. 영상분이 없어 Z_0와 상관없다.',
  llg: 'b상과 c상이 땅에 닿았다. I_a = 0, V_b = V_c = 0이다.',
  lll: '세 상이 닿았다. 전압은 모두 0(세 대칭분 전압도 0), 전류는 평형이고 Z_0와 상관없다.',
};
const size = (z: Complex) => magnitude(z);
const show = (v: number) => (v < 0.005 ? '0' : v.toFixed(2));

/** 길이가 0 이 아닌 마디가 모두 한 직선에 있는가 */
function inLine(list: readonly Complex[]) {
  const [first, ...rest] = list.filter((z) => size(z) > 0.005);
  return !first || rest.every((z) => Math.abs(first.re * z.im - first.im * z.re) < 1e-6);
}

/**
 * 한 눈금(크기 1 의 길이)과 아래 세 칸의 폭. 시각과 상관없이 고장 상태가 정한다.
 * 상의 칸은 이어 붙인 마디가 도는 반지름만큼 넓어져, 고리가 닫히는 상도 화살표가 읽힌다.
 */
function layout(s: Three) {
  const lists = [0, 1, 2].map((k) => parts(s, k));
  const ext = lists.map((list) => {
    let sum = { re: 0, im: 0 };
    return Math.max(...list.map((z) => { sum = { re: sum.re + z.re, im: sum.im + z.im }; return Math.max(size(sum), size(z)); }));
  });
  const side = lists.map((list) => (inLine(list) ? 16 : 5));
  let unit = Math.min(LOW_R / (Math.max(...ext) || 1), TOP_R / (Math.max(...s.map(size)) || 1));
  const widths = () => ext.map((e, k) => Math.max(2 * (e * unit + side[k]), MIN_W));
  while (widths().reduce((a, b) => a + b) > 360) unit *= 0.98;
  const w = widths();
  const spare = (360 - w.reduce((a, b) => a + b)) / 3;
  const wide = w.map((x) => x + spare);
  return { unit, wide, mid: wide.map((x, k) => wide.slice(0, k).reduce((a, b) => a + b, 0) + x / 2) };
}

function Picture({ clock, s, what }: { clock: Clock; s: Three; what: What }) {
  useTime(clock);
  const turn = clock.phase * 360;
  const sym = what === 'i' ? 'I' : 'V';
  const { unit, wide, mid } = layout(s);
  const ruler = unit > 90 ? 0.5 : 1;
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 128" role="img" aria-label="영상분, 정상분, 역상분 각각의 세 상 화살표">
        {s.map((_, j) => {
          const cx = 60 + 120 * j;
          const set = [0, 1, 2].map((k) => parts(s, k)[j]);
          const len = size(set[0]);
          return (
            <g key={j}>
              <text x={cx} y={13} textAnchor="middle" fontSize="13">{svgSub(`${SETS[j]} ${sym}_${j}`)}</text>
              <text x={cx} y={125} textAnchor="middle" fontSize="12">{show(len)}</text>
              <circle cx={cx} cy={66} r={2} fill="var(--muted)" />
              {len >= 0.005 && set.map((z, k) => {
                const deg = angleDeg(z) + turn;
                // 영상분은 셋이 겹치므로 옆으로 나란히 비켜 그린다
                const [ox, oy] = j === 0 ? polar(cx, 66, (k - 1) * 6, deg + 90) : [cx, 66];
                const [x, y] = polar(ox, oy, size(z) * unit, deg);
                return <Arrow key={k} x1={ox} y1={oy} x2={x} y2={y} color={COLORS[k]} width={2} head={7} />;
              })}
            </g>
          );
        })}
        <line x1={120} y1={4} x2={120} y2={126} stroke="var(--line)" />
        <line x1={240} y1={4} x2={240} y2={126} stroke="var(--line)" />
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 210" role="img" aria-label="상마다 세 대칭분을 머리에서 꼬리로 이은 것과 그 합">
        {[0, 1, 2].map((k) => {
          const cx = mid[k];
          const list = parts(s, k);
          const total = list.reduce((a, b) => ({ re: a.re + b.re, im: a.im + b.im }));
          const line = inLine(list);
          let at: [number, number] = [cx, 100];
          const chain = list.map((z, j) => {
            const from = at;
            at = polar(from[0], from[1], size(z) * unit, angleDeg(z) + turn);
            return { j, z, from, to: at };
          }).filter((c) => size(c.z) >= 0.005);
          // 한 줄에 겹치면 마디를 그 줄의 직각으로 비켜 놓는다
          const moved = chain.map((c, n) => {
            if (!line) return c;
            const [dx, dy] = polar(0, 0, 5 + 5 * n, angleDeg(chain[0].z) + turn + 90);
            return { ...c, from: [c.from[0] + dx, c.from[1] + dy] as const, to: [c.to[0] + dx, c.to[1] + dy] as const };
          });
          const [tx, ty] = polar(cx, 100, size(total) * unit, angleDeg(total) + turn);
          return (
            <g key={k}>
              <text x={cx} y={14} textAnchor="middle" fontSize="13" fill={COLORS[k]}>{svgSub(`${NAMES[k]}상 ${sym}_${NAMES[k]}`)}</text>
              <text x={cx} y={188} textAnchor="middle" fontSize="13" fill={COLORS[k]}>{show(size(total))}</text>
              <circle cx={cx} cy={100} r={2.5} fill="var(--text)" />
              {size(total) >= 0.005 && <Arrow x1={cx} y1={100} x2={tx} y2={ty} color={COLORS[k]} width={4.5} head={12} />}
              {line && moved.slice(1).map((c, n) => <line key={c.j} x1={moved[n].to[0]} y1={moved[n].to[1]} x2={c.from[0]} y2={c.from[1]} stroke="var(--muted)" />)}
              {moved.map((c) => (
                // 역상분은 선에 물려주는 점선으로 정상분의 긴 파선과 가른다
                <g key={c.j} strokeDasharray={c.j === 2 ? '2 2.5' : undefined}>
                  <Arrow x1={c.from[0]} y1={c.from[1]} x2={c.to[0]} y2={c.to[1]} color={LINK[c.j].color} dashed={c.j === 1} width={1.8} head={8} />
                </g>
              ))}
            </g>
          );
        })}
        {[1, 2].map((k) => <line key={k} x1={mid[k] - wide[k] / 2} y1={4} x2={mid[k] - wide[k] / 2} y2={190} stroke="var(--line)" />)}
        <text x={172} y={206} fontSize="12" textAnchor="end">눈금</text>
        <path d={`M180 198 V206 M180 202 H${180 + ruler * unit} M${180 + ruler * unit} 198 V206`} fill="none" stroke="var(--text)" strokeWidth={1.4} />
        <text x={188 + ruler * unit} y={206} fontSize="12">{ruler.toFixed(2)}</text>
      </svg>
    </>
  );
}

/** 상마다 영상, 정상, 역상을 이으면 고장 난 상에만 전류가 남고 고장 난 상의 전압이 사라진다 */
export default function FaultCompose() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  const [kind, setKind] = useState<Kind>('lg');
  const [what, setWhat] = useState<What>('i');
  const [k, setK] = useState(1);
  const f = reactance(kind, k);
  const sym = what === 'i' ? 'I' : 'V';
  return (
    <FigFrame title="세 대칭분의 합성" host={host}>
      {() => (
        <>
          <Picture clock={clock} s={what === 'i' ? f.i : f.v} what={what} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="ωt" />
            <Seg label="고장의 종류" options={KINDS} value={kind} onChange={setKind} />
            <Seg label="보는 것" options={WHAT} value={what} onChange={setWhat} />
            <Slider label="Z_0 ÷ Z_1" min={0.2} max={4} step={0.1} value={k} onChange={setK} format={(v) => v.toFixed(1)} />
            <p className="fig-note" style={{ minHeight: '4.8em' }}>{htmlSub(NOTES[kind])}</p>
            <p className="legend-row">
              {SETS.map((n, j) => <span key={n}><i className={LINK[j].dash ? 'dash' : undefined} style={{ background: LINK[j].color, ...(j === 2 && { mask: DOTS }) }} /><em style={{ fontStyle: 'normal' }}>{htmlSub(`${sym}_${j} ${n}`)}</em></span>)}
            </p>
            <p className="fig-note">{htmlSub(what === 'i' ? 'Z_1 = Z_2로 놓고 3상 단락전류를 1로 본다. 눈금은 고장과 Z_0/Z_1에 따라 바뀐다. 크기는 수로 견준다.' : '고장점의 대지전압이고 평소의 상전압이 1이다. 눈금은 고장과 Z_0/Z_1에 따라 바뀐다. 크기는 수로 견준다.')}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
