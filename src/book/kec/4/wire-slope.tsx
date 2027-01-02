import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { CLASSES, heightStep } from './slope.math';

const RANGES = ['70 이하', '70 초과 120 이하', '120 초과 150 이하', '150 초과 200 이하', '200 초과 250 이하', '250 초과 300 이하', '300 초과 350 이하'];
const OPTIONS = CLASSES.map((c, i) => ({ value: i, label: `${c.upto}급` }));
/** 높이 차 1 mm 를 그리는 화면 길이. 가로에 견주어 크게 키웠다 */
const PX = 0.16;
const [LEFT, RIGHT, LOW, RAIL] = [60, 292, 138, 178];

/** 설계속도가 높을수록 전차선에 줄 수 있는 기울기가 작아 두 지지점의 높이 차가 줄어든다 */
export default function WireSlope() {
  const [i, setI] = useState(3);
  const [span, setSpan] = useState(50);
  const g = CLASSES[i].permille;
  const step = heightStep(g, span);
  const y2 = LOW - step * PX;
  return (
    <FigFrame title="설계속도와 전차선의 기울기">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 210" role="img" aria-label="두 지지물 사이의 전차선 높이 차와 지지물 간 거리">
            <path d={`M14 ${RAIL}H346`} stroke="var(--muted)" strokeWidth={3.5} />
            <text x={346} y={RAIL - 8} fontSize="12" textAnchor="end" fill="var(--muted)">레일면</text>
            <path d={`M${LEFT} ${RAIL}V30M${RIGHT} ${RAIL}V30`} stroke="var(--text)" strokeWidth={3} />
            <path d={`M${LEFT} ${LOW}L${RIGHT} ${y2}`} stroke="var(--m-copper)" strokeWidth={3} />
            <circle cx={LEFT} cy={LOW} r={3.5} fill="var(--text)" />
            <circle cx={RIGHT} cy={y2} r={3.5} fill="var(--text)" />
            <path d={`M${LEFT} ${LOW}H${RIGHT + 24}`} stroke="var(--accent)" strokeWidth={1.2} strokeDasharray="5 4" />
            {step > 0 && <path d={`M${RIGHT + 14} ${LOW}V${y2}M${RIGHT + 9} ${y2}H${RIGHT + 19}`} stroke="var(--accent)" strokeWidth={2} fill="none" />}
            <text x={RIGHT + 8} y={LOW + 18} fontSize="13" fill="var(--accent)">{`${step} mm`}</text>
            <text x={(LEFT + RIGHT) / 2} y={LOW + 20} fontSize="12" textAnchor="middle" fill="var(--text)">{`지지물 간 거리 ${span} m`}</text>
            <path d={`M${LEFT} ${RAIL + 14}H${RIGHT}M${LEFT} ${RAIL + 9}V${RAIL + 19}M${RIGHT} ${RAIL + 9}V${RAIL + 19}`} stroke="var(--muted)" strokeWidth={1.2} fill="none" />
            <text x={(LEFT + RIGHT) / 2} y={28} fontSize="13" textAnchor="middle" fill="var(--text)">{`기울기 ${g}/1000`}</text>
            <text x={LEFT + 60} y={LOW - step * PX * (60 / (RIGHT - LEFT)) - 16} fontSize="12" textAnchor="middle" fill="var(--text)">전차선</text>
          </svg>
          <div className="fig-body">
            <Seg label="속도등급" options={OPTIONS} value={i} onChange={setI} />
            <Slider label="지지물 간 거리" min={20} max={60} step={5} value={span} onChange={setSpan} format={(v) => `${v} m`} />
            <p className="fig-note" style={{ minHeight: '4.8em' }}>
              설계속도 {RANGES[i]} km/h. {g === 0 ? '기울기가 0이라 두 지지점의 높이가 같다.' : `높이 차는 ${g} × ${span} = ${step} mm까지다.`}
            </p>
            <p className="fig-note">구분장치나 분기 구간에는 기울기를 주지 않는다. 높이 차는 크게 키워 그렸고, 지지물 간 거리는 보기 값이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
