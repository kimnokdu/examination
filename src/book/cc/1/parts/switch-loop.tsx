import { Flow } from '../../../../motion/Flow';
import { Arrow } from '../../../../visuals/common/Arrow';
import { Round, Sym, Txt, Wire } from '../../../../visuals/common/symbols';

/**
 * 전원, 바꿈 스위치, 저항과 저장 소자 하나의 직렬 회로. 스위치가 a 면 전원에, b 면 전원을 떼고 단락한 길에 이어진다.
 * at 은 흐름 점이 간 거리(시계 방향이 +). 전류가 거의 없으면(live=false) 점을 감춘다.
 */
export function SwitchLoop({ kind, toSource, at, live, e, signs, label }: {
  kind: 'L' | 'C'; toSource: boolean; at: number; live: boolean; e: string; signs?: number; label: string;
}) {
  const marks = Array.from({ length: signs ?? 0 }, (_, n) => 9 + n * 13);
  return (
    <svg className="viz-svg" viewBox="0 0 360 100" role="img" aria-label={label}>
      <Wire pts={[[36, 36], [36, 24], [84, 24]]} />
      <Round x={36} y={50} mark="E" label={e} lx={56} ly={54} />
      {/* 1-17 과 같이 전원은 위쪽, 소자는 전류(화살표 쪽)가 들어가는 쪽이 + 다 */}
      <Txt x={14} y={42}>+</Txt>
      <Txt x={14} y={68}>−</Txt>
      <Txt x={134} y={46}>+</Txt>
      <Txt x={188} y={46}>−</Txt>
      <Txt x={240} y={46}>+</Txt>
      <Txt x={298} y={46}>−</Txt>
      <Wire pts={[[36, 64], [36, 88], [326, 88], [326, 24], [304, 24]]} />
      <Wire pts={[[108, 88], [108, 54]]} />
      <line x1={126} y1={24} x2={toSource ? 86 : 108} y2={toSource ? 24 : 52} stroke="currentColor" strokeWidth={2.2} />
      {[[84, 24], [108, 54], [126, 24]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={2.8} fill="currentColor" />)}
      <Txt x={84} y={16}>a</Txt>
      <Txt x={97} y={58}>b</Txt>
      <Sym kind="R" x={126} y={24} len={70} label="R" ly={46} />
      <Wire pts={[[196, 24], [234, 24]]} />
      <Sym kind={kind} x={234} y={24} len={70} label={kind} ly={52} />
      {kind === 'C' && marks.map((dy) => (
        <g key={dy}>
          <text x={255} y={24 + dy + 6} fontSize="13" textAnchor="middle" fill="var(--pole-n)">+</text>
          <text x={283} y={24 + dy + 6} fontSize="13" textAnchor="middle" fill="var(--pole-s)">−</text>
        </g>
      ))}
      {live && <Flow d={toSource ? 'M36 36L36 24L326 24L326 88L36 88L36 64' : 'M108 54L126 24L326 24L326 88L108 88Z'} at={at} />}
      <Arrow x1={200} y1={12} x2={228} y2={12} color="var(--flow)" />
      <Txt x={238} y={16} color="var(--flow)">i</Txt>
    </svg>
  );
}
