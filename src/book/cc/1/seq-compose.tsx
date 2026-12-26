import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { Arrow } from '../../../visuals/common/Arrow';
import { polar } from '../../../visuals/common/geom';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { angleDeg, magnitude, type Complex } from './complex.math';
import { FigFrame } from '../../FigFrame';
import { CASES, VOLTS, parts, split, type CaseName } from './sequence.math';

const NAMES = ['a', 'b', 'c'];
const PHASES = NAMES.map((n, k) => ({ value: k, label: `${n}상` }));
const COLORS = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const TITLES = ['영상분 V_0', '정상분 V_1', '역상분 V_2'];
/** 100 V 의 길이: 위의 작은 그림과 아래의 큰 그림 */
const [SMALL, BIG] = [0.38, 0.68];
/** k상이 대칭분에 곱하는 것의 이름 */
const TERM = [['V_0', 'V_1', 'V_2'], ['V_0', 'a²V_1', 'aV_2'], ['V_0', 'aV_1', 'a²V_2']];
/** 이어 붙인 마디의 모양: 영상, 정상, 역상 */
const LINK = [{ color: 'var(--muted)', dash: false }, { color: 'var(--text)', dash: true }, { color: 'var(--muted)', dash: true }];
const volt = (z: Complex) => Math.round(magnitude(z) * 10) / 10;
const phaseVolts = (name: CaseName) => VOLTS[name].map(volt);

/** 길이가 0이 아닌 마디가 모두 한 직선에 있는가(서로의 외적이 0) */
function inLine(s: ReturnType<typeof split>, phase: number) {
  const [first, ...rest] = parts(s, phase).filter((z) => magnitude(z) > 0.5);
  return rest.every((z) => Math.abs(first.re * z.im - first.im * z.re) < 1e-6 * magnitude(first) * magnitude(z));
}

function Picture({ clock, name, phase }: { clock: Clock; name: CaseName; phase: number }) {
  useTime(clock);
  const turn = clock.phase * 360;
  const v = VOLTS[name];
  const s = split(v);
  const sets = [0, 1, 2].map((j) => [0, 1, 2].map((k) => parts(s, k)[j]));
  /** 고른 상의 대칭분을 머리에서 꼬리로 잇는다. 길이가 0인 마디는 건너뛴다 */
  let at: [number, number] = [180, 99];
  const chain = parts(s, phase).map((z, j) => {
    const from = at;
    at = polar(from[0], from[1], magnitude(z) * BIG, angleDeg(z) + turn);
    return { j, from, to: at };
  }).filter((c) => magnitude(parts(s, phase)[c.j]) > 0.5);
  // 한 줄에 겹치면 마디를 그 줄의 직각으로 비켜 놓고, 끝과 다음 처음은 가는 선으로 잇는다
  const shifted = chain.map((c, i) => {
    if (!inLine(s, phase)) return c;
    const [dx, dy] = polar(0, 0, 7 + 6 * i, angleDeg(parts(s, phase)[chain[0].j]) + turn + 90);
    return { j: c.j, from: [c.from[0] + dx, c.from[1] + dy] as const, to: [c.to[0] + dx, c.to[1] + dy] as const };
  });
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 146" role="img" aria-label="영상분, 정상분, 역상분 각각의 세 상 화살표">
        {sets.map((set, j) => {
          const cx = 60 + 120 * j;
          const size = volt(set[0]);
          return (
            <g key={j}>
              <text x={cx} y={13} textAnchor="middle" fontSize="13">{svgSub(TITLES[j])}</text>
              <text x={cx} y={140} textAnchor="middle" fontSize="12">{size < 0.5 ? '0 V' : `${size} V`}</text>
              <circle cx={cx} cy={72} r={2} fill="var(--muted)" />
              {size >= 0.5 && set.map((z, k) => {
                const deg = angleDeg(z) + turn;
                /* 영상분은 셋이 겹치므로 옆으로 나란히 비켜 그린다 */
                const [ox, oy] = j === 0 ? polar(cx, 72, (k - 1) * 8, deg + 90) : [cx, 72];
                const [x, y] = polar(ox, oy, magnitude(z) * SMALL, deg);
                const [tx, ty] = polar(ox, oy, magnitude(z) * SMALL + 8, deg);
                return (
                  <g key={k}>
                    <Arrow x1={ox} y1={oy} x2={x} y2={y} color={COLORS[k]} width={2.2} head={8} />
                    {j > 0 && <text x={tx} y={ty + 4} fontSize="12" textAnchor="middle" fill={COLORS[k]}>{NAMES[k]}</text>}
                  </g>
                );
              })}
            </g>
          );
        })}
        <line x1={120} y1={6} x2={120} y2={138} stroke="var(--line)" />
        <line x1={240} y1={6} x2={240} y2={138} stroke="var(--line)" />
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 198" role="img" aria-label="원래의 세 전압과, 고른 상의 대칭분 셋을 머리에서 꼬리로 이은 것">
        <circle cx={180} cy={99} r={2.5} fill="var(--text)" />
        {v.map((z, k) => { const [x, y] = polar(180, 99, magnitude(z) * BIG, angleDeg(z) + turn); return magnitude(z) < 0.5 ? null : <Arrow key={k} x1={180} y1={99} x2={x} y2={y} color={COLORS[k]} width={4.5} head={12} />; })}
        {inLine(s, phase) && shifted.slice(1).map((c, i) => <line key={c.j} x1={shifted[i].to[0]} y1={shifted[i].to[1]} x2={c.from[0]} y2={c.from[1]} stroke="var(--muted)" />)}
        {shifted.map((c) => <Arrow key={c.j} x1={c.from[0]} y1={c.from[1]} x2={c.to[0]} y2={c.to[1]} color={LINK[c.j].color} dashed={LINK[c.j].dash} width={1.6} head={8} />)}
      </svg>
    </>
  );
}

/** 어떤 세 전압도 영상, 정상, 역상의 세 벌을 상마다 더하면 그대로 나온다 */
export default function SeqCompose() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  const [name, setName] = useState<CaseName>('lost');
  const [phase, setPhase] = useState(1);
  const [v0, v1, v2] = split(VOLTS[name]).map(volt);
  const overlap = inLine(split(VOLTS[name]), phase);
  const zero = magnitude(VOLTS[name][phase]) < 0.5;
  return (
    <FigFrame title="세 대칭분을 더하면 원래의 전압" host={host}>
      {() => (
        <>
          <Picture clock={clock} name={name} phase={phase} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="ωt" />
            <Seg label="전압의 상태" options={CASES} value={name} onChange={setName} />
            <Seg label="더해 보는 상" options={PHASES} value={phase} onChange={setPhase} />
            <p className="fig-note"><strong>{htmlSub(`V_0 ${v0} V, V_1 ${v1} V, V_2 ${v2} V`)}</strong><br />가는 화살표는 {NAMES[phase]}상의 {htmlSub(TERM[phase].join(', '))}를 차례로 이은 것이다(길이 0은 빠진다).{overlap ? ' 한 줄에 겹쳐 옆으로 비켜 그렸다.' : ''}{zero ? ' 처음 점으로 돌아와 0이다.' : ''}{v0 > 0 ? ' 위의 영상분 셋은 겹치므로 나란히 비켜 그렸다.' : ''}</p>
            <p className="legend-row">
              {phaseVolts(name).map((size, k) => <span key={`p${k}`}><i style={{ background: COLORS[k] }} /><em style={{ fontStyle: 'normal' }}>{htmlSub(`V_${NAMES[k]} ${size} V`)}</em></span>)}
              {LINK.map((l, j) => <span key={j}><i className={l.dash ? 'dash' : undefined} style={{ background: l.color }} /><em style={{ fontStyle: 'normal' }}>{htmlSub(TERM[phase][j])}</em></span>)}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
