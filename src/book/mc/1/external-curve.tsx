import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { noLoad, RATED, regulation, shortingCurve, terminalVoltage, type Excitation } from './dc-generator.math';

const KINDS: { value: Excitation; label: string; text: string }[] = [
  { value: 'separate', label: '타여자', text: '계자전류가 부하와 관계없이 일정해 전압이 조금만 떨어진다.' },
  { value: 'shunt', label: '분권', text: '단자전압이 떨어지면 계자전류도 줄어 타여자보다 더 떨어진다. 부하저항을 계속 줄이면 전류가 최댓값을 지나 되돌아온다.' },
  { value: 'series', label: '직권', text: '부하전류가 곧 계자전류다. 무부하에서는 잔류전압뿐이다. 처음에 가파르게 오르다가 포화하면 눕고, 부하가 더 커지면 저항강하와 전기자 반작용으로 떨어진다.' },
  { value: 'flat', label: '평복권', text: '직권계자가 떨어질 몫을 메워 정격에서 무부하와 같은 전압이 된다.' },
  { value: 'over', label: '과복권', text: '직권계자를 더 세게 해 부하가 늘면 전압이 오른다.' },
  { value: 'differential', label: '차동복권', text: '직권계자가 분권계자를 깎는다. 부하가 늘면 전압이 가파르게 떨어진다.' },
];
const S = makeScale({ x0: 40, x1: 344, y0: 24, y1: 196 }, [0, 70], [0, 130]);
const CURVES: Record<Excitation, string> = Object.fromEntries(KINDS.map(({ value: k }) => [k, k === 'shunt' || k === 'differential'
  ? shortingCurve(k).map(({ I, V }, i) => `${i ? 'L' : 'M'}${S.x(I).toFixed(1)} ${S.y(V).toFixed(1)}`).join('')
  : S.path((i) => terminalVoltage(k, i), 0, 40, 40)])) as Record<Excitation, string>;
const tenth = (v: number) => Math.round(v * 10) / 10;

/** 부하가 늘 때 계자전류가 어떻게 되느냐가 단자전압이 떨어질지 오를지를 정한다 */
export default function ExternalCurve() {
  const [kind, setKind] = useState<Excitation>('shunt');
  const [load, setLoad] = useState(RATED.I);
  const v = tenth(terminalVoltage(kind, load));
  const [v0, vn] = [tenth(noLoad(kind)), tenth(terminalVoltage(kind, RATED.I))];
  const e = tenth(regulation(v0, vn));
  return (
    <FigFrame title="여자 방식과 외부특성">
      {() => (
        <div className="fig-body">
          <Seg label="여자 방식" options={KINDS.map(({ value, label }) => ({ value, label }))} value={kind} onChange={setKind} />
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="여섯 가지 직류발전기의 부하전류와 단자전압">
            <Axes s={S} xTicks={[0, 20, 40, 60]} yTicks={[0, 50, 100]} xLabel="부하전류 I [A]" yLabel="단자전압 V [V]" />
            {KINDS.map((k) => k.value !== kind && <path key={k.value} d={CURVES[k.value]} fill="none" stroke="var(--muted)" strokeWidth={1.2} opacity={0.45} />)}
            <path d={CURVES[kind]} fill="none" stroke="var(--accent)" strokeWidth={2.8} />
            <line x1={S.x(RATED.I)} y1={24} x2={S.x(RATED.I)} y2={196} stroke="var(--muted)" strokeDasharray="3 3" />
            <circle cx={S.x(load)} cy={S.y(v)} r={5.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <Slider label="부하전류" min={0} max={30} step={1} value={load} onChange={setLoad} format={(x) => `${x} A`} />
          <p className="fig-note">단자전압은 {v.toFixed(1)} V다. {KINDS.find((k) => k.value === kind)!.text}</p>
          <p className="fig-note">{kind === 'series' ? '정격전류는 20 A(점선)다.' : `무부하 ${v0.toFixed(1)} V, 정격전류 20 A(점선)에서 ${vn.toFixed(1)} V다. 이것을 정격전압으로 보면 전압변동률은 ${e < 0 ? '−' : ''}${Math.abs(e).toFixed(1)}%다.`} 계자저항과 회전수는 그대로 두었다.</p>
        </div>
      )}
    </FigFrame>
  );
}
