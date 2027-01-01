import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Nodes, Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { startAt, startField, startRatio, type Start } from './single-phase.math';

const TAU = Math.PI * 2;
const [CX, CY, K] = [282, 112, 2.7];
const NAMES: { value: Start; label: string }[] = [{ value: 'split', label: '분상 기동' }, { value: 'cap', label: '콘덴서 기동' }, { value: 'run', label: '영구 콘덴서' }];
const SAY: Record<Start, string> = {
  split: '저항이 큰 보조권선의 전류가 조금 앞선다. 자계의 끝이 길쭉한 타원을 그린다.',
  cap: '콘덴서가 두 전류를 90° 벌린다. 타원이 둥글어지고 토크가 커진다.',
  run: '운전에 맞춘 작은 콘덴서라 기동할 때는 보조권선 전류가 작다. 스위치가 없고 콘덴서를 늘 이어 둔다.',
};

/** 두 권선의 전류가 시간으로 어긋나야 자계가 돌고, 90° 에 가까울수록 기동토크가 크다 */
export default function StartMethods() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(5, host);
  useTime(clock);
  const [kind, setKind] = useState<Start>('split');
  const [flip, setFlip] = useState(false);
  const q = startAt(kind);
  const wt = clock.phase * TAU;
  const at = (a: number) => { const v = startField(kind, a, flip); return [CX + v.x * K, CY - v.y * K] as const; };
  const loop = useMemo(() => Array.from({ length: 73 }, (_, i) => { const [x, y] = at((i / 72) * TAU); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join('') + 'Z', [kind, flip]);
  const [x, y] = at(wt);
  const cap = kind !== 'split', sw = kind !== 'run';
  // 보조 가지: 위에서부터 스위치, 콘덴서, 권선. 없는 것은 전선으로 잇는다
  const X = 128;
  return (
    <FigFrame title="보조권선으로 기동하는 방식" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 220" role="img" aria-label="주권선과 보조권선의 회로, 합성 자계의 끝이 그리는 길">
            <Wire pts={[[24, 98], [24, 24], [X, 24], [X, 32]]} /><Wire pts={[[24, 126], [24, 204], [X, 204], [X, 190]]} />
            <Wire pts={[[74, 24], [74, 84]]} /><Wire pts={[[74, 144], [74, 204]]} />
            <Nodes at={[[74, 24], [74, 204]]} />
            <Round x={24} y={112} mark="~" />
            <Sym kind="L" x={74} y={84} rot={90} len={60} color="var(--ph-a)" width={2.4} />
            <Txt x={66} y={164} anchor="end" color="var(--ph-a)">주권선</Txt>
            {sw ? <Sym kind="ON" x={X} y={32} rot={90} len={40} label="스위치" /> : <Wire pts={[[X, 32], [X, 72]]} />}
            {cap ? <Sym kind="C" x={X} y={72} rot={90} len={40} label="콘덴서" /> : <Wire pts={[[X, 72], [X, 112]]} />}
            <Sym kind="L" x={X} y={112} rot={90} len={78} color="var(--ph-b)" width={2.4} label="보조권선" />
            {flip && <Txt x={X + 15} y={172} anchor="start" color="var(--ph-b)">(거꾸로)</Txt>}
            <path d={`M${CX - 66} ${CY}H${CX + 66}M${CX} ${CY - 56}V${CY + 56}`} stroke="var(--line)" strokeWidth={1.2} />
            <path d={loop} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="4 3" />
            {Math.abs(x - CX) > 2 && <Arrow x1={CX} y1={CY} x2={x} y2={CY} color="var(--ph-a)" width={2.4} head={8} />}
            {Math.abs(y - CY) > 2 && <Arrow x1={CX} y1={CY} x2={CX} y2={y} color="var(--ph-b)" width={2.4} head={8} />}
            <Arrow x1={CX} y1={CY} x2={x} y2={y} color="var(--text)" width={3} head={10} />
            <Txt x={CX} y={36}>합성 자계</Txt>
            <Txt x={CX} y={194}>{flip ? '시계 방향으로 돈다' : '시계 반대로 돈다'}</Txt>
          </svg>
          <div className="fig-body">
            <p className="fig-note" style={{ minHeight: 0 }} aria-live="polite">{`${SAY[kind]} 보조권선 전류가 ${q.lead.toFixed(1)}° 앞서고, 기동토크는 분상 기동의 ${startRatio(kind).toFixed(1)}배다.`}</p>
            <TimeBar clock={clock} format={(p) => `${Math.round(p * 360)}°`} label="전원의 위상" />
            <Seg label="기동 방식" options={NAMES} value={kind} onChange={setKind} />
            <Seg label="보조권선의 접속" options={[{ value: false, label: '그대로' }, { value: true, label: '보조권선 뒤집기' }]} value={flip} onChange={setFlip} />
            <p className="fig-note">가로 화살표는 주권선의 자계, 세로 화살표는 보조권선의 자계, 굵은 것이 합이다. 멈춘 순간의 값이고 두 권선의 권수를 같다고 놓았다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
