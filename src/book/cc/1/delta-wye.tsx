import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { wye } from './three-phase.math';

const CA = 30;
const num = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(2));

/** 두 점 사이에 놓은 저항. 가운데에 네모를 눕힌다 */
function Res({ from, to }: { from: readonly [number, number]; to: readonly [number, number] }) {
  const [x, y] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const deg = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  return (
    <g>
      <Wire pts={[from, to]} />
      <rect x={-17} y={-7} width={34} height={14} transform={`translate(${x} ${y}) rotate(${deg})`} fill="var(--surface)" stroke="currentColor" strokeWidth={1.8} />
    </g>
  );
}

/** Δ의 저항을 바꾸어도, 마주 보는 식으로 구한 Y 는 어느 두 단자 사이에서도 저항이 같다 */
export default function DeltaWye() {
  const [ab, setAb] = useState(30);
  const [bc, setBc] = useState(30);
  const y = wye(ab, bc, CA);
  const seen = (ab * (bc + CA)) / (ab + bc + CA);
  const rounded = [y.a, y.b, y.c, seen].some((v) => Math.abs(v - Math.round(v)) > 1e-9);
  const [A, B, C] = [[90, 24], [28, 130], [152, 130]] as const;
  const [a, b, c, o] = [[270, 24], [208, 130], [332, 130], [270, 92]] as const;
  return (
    <FigFrame title="Δ 부하와 같은 단자의 Y 부하">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 188" role="img" aria-label="왼쪽은 세 저항이 삼각형을 이룬 Δ, 오른쪽은 세 저항이 가운데 점에 모인 Y">
            <Res from={A} to={B} />
            <Res from={B} to={C} />
            <Res from={C} to={A} />
            <Res from={a} to={o} />
            <Res from={b} to={o} />
            <Res from={c} to={o} />
            <Nodes at={[A, B, C, a, b, c, o]} />
            {([[A, B, C], [a, b, c]] as const).map(([p, q, r], k) => (
              <g key={k}>
                <Txt x={p[0]} y={p[1] - 8}>a</Txt>
                <Txt x={q[0] - 10} y={q[1] + 12}>b</Txt>
                <Txt x={r[0] + 10} y={r[1] + 12}>c</Txt>
              </g>
            ))}
            <Txt x={38} y={70}>{`${ab}`}</Txt>
            <Txt x={90} y={151}>{`${bc}`}</Txt>
            <Txt x={142} y={70}>{`${CA}`}</Txt>
            <Txt x={290} y={60} anchor="start">{`R_a ${num(y.a)}`}</Txt>
            <Txt x={240} y={150}>{`R_b ${num(y.b)}`}</Txt>
            <Txt x={304} y={150}>{`R_c ${num(y.c)}`}</Txt>
            <Txt x={90} y={176} size={13}>Δ [Ω]</Txt>
            <Txt x={270} y={176} size={13}>Y [Ω]</Txt>
          </svg>
          <div className="fig-body">
            <Slider label="R_{ab}" min={10} max={90} step={10} value={ab} onChange={setAb} format={(v) => `${v} Ω`} />
            <Slider label="R_{bc}" min={10} max={90} step={10} value={bc} onChange={setBc} format={(v) => `${v} Ω`} />
            <p className="fig-note">
              <strong>a-b 사이의 저항은 두 회로 모두 {rounded ? '약 ' : ''}{num(seen)} Ω</strong>이다(c는 열어 둔다).<br />
              R<sub>ca</sub>는 30 Ω으로 고정했다. {ab === CA && bc === CA ? '세 저항이 같으면 Y는 3분의 1이다.' : '저항이 다르면 셋을 따로 셈한다.'}{rounded ? ' 소수 셋째 자리에서 반올림해 끝자리가 1쯤 다를 수 있다.' : ''}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
