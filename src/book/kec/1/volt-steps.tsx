import { useRef, useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { HIGH, judge, LOW, place, volt, VOLTS, type Kind } from './voltage.math';

const [X0, W] = [24, 104];
const at = (u: number) => X0 + u * W;

/** 전압을 옮기며 "넘는가"를 차례로 물으면 저압, 고압, 특고압이 갈린다. 경계값은 아래 칸에 든다 */
export default function VoltSteps() {
  const [kind, setKind] = useState<Kind>('ac');
  const [i, setI] = useState(6);
  const host = useRef<HTMLElement>(null);
  const v = VOLTS[i];
  const j = judge(kind, v);
  const other = judge(kind === 'ac' ? 'dc' : 'ac', v).cls;
  const name = kind === 'ac' ? '교류' : '직류';
  const low = volt(LOW[kind]);
  const asks = [
    { q: `7 kV 를 넘는가?`, yes: j.over7, then: '특고압', used: true },
    { q: `${name} ${low} 를 넘는가?`, yes: j.overLow, then: '고압', used: !j.over7 },
  ];
  const x = at(place(kind, v));
  return (
    <FigFrame title="두 번 물어 전압을 가른다" host={host}>
      {() => (
        <>
          <div className="fig-body">
            <svg className="viz-svg" viewBox="0 0 360 250" role="img" aria-label={`${name} ${volt(v)} 는 ${j.cls}이다`}>
              <text x={180} y={20} textAnchor="middle" fontSize="15" fontWeight={700}>{`${name} ${volt(v)}`}</text>
              {['저압', '고압', '특고압'].map((c, k) => (
                <g key={c}>
                  <rect x={at(k) + 1} y={52} width={W - 2} height={34} rx={5} fill="var(--accent)" fillOpacity={j.cls === c ? 0.22 : 0.05} stroke={j.cls === c ? 'var(--accent)' : 'var(--line)'} strokeWidth={j.cls === c ? 2.5 : 1.2} />
                  <text x={at(k + 0.5)} y={74} textAnchor="middle" fontSize={j.cls === c ? 15 : 13} fontWeight={j.cls === c ? 700 : 400}>{c}</text>
                </g>
              ))}
              <path d={`M${x - 6} 30 H${x + 6} L${x} 42 Z`} fill="currentColor" />
              <line x1={x} y1={42} x2={x} y2={50} stroke="currentColor" strokeWidth={2} />
              <line x1={X0} y1={100} x2={at(3)} y2={100} stroke="var(--muted)" strokeWidth={1.5} />
              {[1, 2].map((k) => (
                <g key={k}>
                  <circle cx={at(k)} cy={100} r={5} fill="currentColor" />
                  <text x={at(k)} y={120} textAnchor="middle" fontSize="12">{k === 1 ? low : volt(HIGH)}</text>
                </g>
              ))}
              {asks.map((a, k) => {
                const y = 134 + k * 40;
                return (
                  <g key={a.q} opacity={a.used ? 1 : 0.4}>
                    <rect x={16} y={y} width={196} height={30} rx={6} fill="none" stroke={a.used ? 'currentColor' : 'var(--line)'} strokeWidth={1.2} />
                    <text x={26} y={y + 20} fontSize="13">{`${k + 1}. ${a.q}`}</text>
                    <text x={222} y={y + 20} fontSize="13" fontWeight={a.used && a.yes ? 700 : 400}>{!a.used ? '묻지 않는다' : a.yes ? `예 → ${a.then}` : '아니오 ↓'}</text>
                  </g>
                );
              })}
              <text x={26} y={236} fontSize="13" fontWeight={!j.overLow ? 700 : 400} opacity={!j.overLow ? 1 : 0.4}>둘 다 아니오 → 저압</text>
            </svg>
            <Seg label="교류와 직류" options={[{ value: 'ac', label: '교류' }, { value: 'dc', label: '직류' }]} value={kind} onChange={setKind} />
            <Slider label="전압" min={0} max={VOLTS.length - 1} step={1} value={i} onChange={setI} format={(k) => volt(VOLTS[k])} />
            <p className="fig-note">
              {`${name} ${volt(v)}: ${j.cls}. `}
              {other === j.cls ? `${kind === 'ac' ? '직류' : '교류'}라도 같다.` : `같은 값이 ${kind === 'ac' ? '직류' : '교류'}라면 ${other}이다.`}
              {' '}눈금은 세 칸의 너비를 같게 그려 전압에 비례하지 않는다. 꽉 찬 점은 그 값이 왼쪽 칸에 든다는 표시다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
