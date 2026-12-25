import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { arcPath } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { CONNS, N, abs, arg, ends, kinds, lineRatio, rot, shift, solve, sub, type C, type Conn } from './connection.math';

/** 1차 선간전압 1 의 길이(위의 두 도형) */
const U = 56;
/** 아래 두 화살표에서 V_AB 의 길이 */
const L = 33;
const COLORS = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];

function Diagram({ cx, pts, kind, names, turn }: { cx: number; pts: C[]; kind: 'D' | 'Y' | 'V'; names: string[]; turn: number }) {
  const at = (z: C): C => { const r = rot(z, turn); return [cx + U * r[0], 72 - U * r[1]]; };
  const out = (z: C, deg: number, d: number): C => { const [x, y] = at(z); const r = (deg * Math.PI) / 180; return [x + d * Math.cos(r), y - d * Math.sin(r)]; };
  return (
    <g>
      {kind === 'Y' && (() => { const [a, b] = [at(pts[0]), at(pts[1])]; return <Arrow x1={b[0]} y1={b[1]} x2={a[0]} y2={a[1]} color="var(--text)" width={1.6} dashed head={8} />; })()}
      {[0, 1, 2].map((k) => {
        const e = ends(kind, k);
        if (!e) { const [a, b] = [at(pts[0]), at(pts[2])]; return <path key={k} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke="var(--line)" strokeDasharray="4 4" />; }
        const [head, tail] = [at(pts[e[0]]), at(pts[e[1]])];
        return <Arrow key={k} x1={tail[0]} y1={tail[1]} x2={head[0]} y2={head[1]} color={COLORS[k]} width={3} head={10} />;
      })}
      {[0, 1, 2].map((k) => {
        const [x, y] = out(pts[k], arg(pts[k]) + turn, 12);
        return <text key={k} x={x} y={y + 4} fontSize="13" textAnchor="middle">{names[k]}</text>;
      })}
      {kind === 'Y' && (() => { const [x, y] = out(pts[N], arg(pts[0]) + 180 + turn, 12); return <text x={x} y={y + 4} fontSize="12" textAnchor="middle" fill="var(--muted)">{names[N]}</text>; })()}
    </g>
  );
}

function Picture({ clock, conn }: { clock: Clock; conn: Conn }) {
  useTime(clock);
  const turn = clock.phase * 360;
  const { primary, secondary } = solve(conn);
  const [pk, sk] = kinds(conn);
  const d = shift(conn);
  const va = rot(sub(primary[0], primary[1]), turn);
  const vb = rot(sub(secondary[0], secondary[1]), turn);
  const [ox, oy] = [180, 212];
  const tip = (z: C): C => [ox + L * z[0], oy - L * z[1]];
  const [a, b] = [tip(va), tip(vb)];
  const tag = (z: C, extra: number, text: string, color: string, half = 12) => {
    const r = ((arg(z) + extra) * Math.PI) / 180;
    const len = L * abs(z) + 12 + half * Math.abs(Math.cos(r));
    return <text x={ox + len * Math.cos(r)} y={oy - len * Math.sin(r) + 4} fontSize="13" textAnchor="middle" fill={color}>{svgSub(text)}</text>;
  };
  const sign = Math.sign(d);
  return (
    <svg className="viz-svg" viewBox="0 0 360 290" role="img" aria-label="1차와 2차 권선의 전압 벡터가 만드는 삼각형이나 별 모양, 그리고 두 선간전압의 위상차">
      <Diagram cx={90} pts={primary} kind={pk} names={['A', 'B', 'C', 'N']} turn={turn} />
      <Diagram cx={270} pts={secondary} kind={sk} names={['a', 'b', 'c', 'n']} turn={turn} />
      <text x={10} y={156} fontSize="12">{`1차 ${pk === 'D' ? 'Δ' : pk}`}</text>
      <text x={350} y={156} fontSize="12" textAnchor="end">{`2차 ${sk === 'D' ? 'Δ' : sk}`}</text>
      <Arrow x1={ox} y1={oy} x2={a[0]} y2={a[1]} color="var(--text)" width={d ? 2 : 5} head={d ? 9 : 11} />
      <Arrow x1={ox} y1={oy} x2={b[0]} y2={b[1]} color="var(--accent)" width={2.4} head={9} />
      {d !== 0 && <path d={arcPath(ox, oy, 14, Math.min(arg(va), arg(va) + d), Math.max(arg(va), arg(va) + d))} fill="none" stroke="var(--accent)" strokeWidth={1.4} />}
      {d !== 0 ? <>{tag(va, -sign * 24, 'V_{AB}', 'var(--text)')}{tag(vb, sign * 20, 'V_{ab}', 'var(--accent)')}</> : tag(va, 0, 'V_{AB}, V_{ab}', 'var(--accent)', 28)}
      <text x={10} y={190} fontSize="12">각변위</text>
      <text x={10} y={210} fontSize="14" fill="var(--accent)">{d === 0 ? '0°' : `${Math.abs(d).toFixed(0)}°`}</text>
      <text x={10} y={230} fontSize="12">{d === 0 ? '같은 위상' : d > 0 ? '2차가 앞섬' : '2차가 뒤짐'}</text>
    </svg>
  );
}

/** 결선에 따라 2차 선간전압의 크기와 위상이 어떻게 달라지는가 */
export default function ConnectionPhasor() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(14, host, false);
  const [conn, setConn] = useState<Conn>('DY');
  const r = lineRatio(conn);
  return (
    <FigFrame title="결선별 전압 벡터" host={host}>
      {() => (
        <>
          <Picture clock={clock} conn={conn} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="벡터를 돌린 각" />
            <Seg label="결선(1차-2차)" options={CONNS} value={conn} onChange={setConn} />
            <p className="fig-note">색 화살표는 1호, 2호, 3호의 권선전압이다. 권수비를 1로 놓았다. 그러면 2차 선간전압은 1차의 <strong>{r > 1.01 ? '√3배' : r < 0.99 ? '1/√3배' : '1배'}</strong>다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
