import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { BEFORE, kN, lossPct, strengthOk } from './strength.math';

/** 0.1 kN 을 가로 길이로 */
const [X0, S] = [66, 1.3];
const x = (v: number) => X0 + v * S;

/** 접속부의 인장하중이 원래의 80 % 까지 내려가면 "20 % 이상 감소"에 걸린다 */
export default function JointStrength() {
  const [after, setAfter] = useState(170);
  const [slack, setSlack] = useState(false);
  const ok = strengthOk(after, slack);
  const loss = lossPct(after);
  return (
    <FigFrame title="이은 자리가 잃은 세기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 170" role="img" aria-label={`원래 ${kN(BEFORE)} kN 전선의 접속부가 ${kN(after)} kN. 감소 ${loss} %`}>
            <text x={X0 - 8} y={46} textAnchor="end" fontSize="13">전선</text>
            <rect x={X0} y={30} width={BEFORE * S} height={24} rx={4} fill="var(--muted)" fillOpacity={0.45} />
            <text x={X0 - 8} y={62} textAnchor="end" fontSize="13">{`${kN(BEFORE)} kN`}</text>
            <text x={X0 - 8} y={96} textAnchor="end" fontSize="13">접속부</text>
            <rect x={X0} y={80} width={after * S} height={24} rx={4} fill={slack ? 'var(--muted)' : ok ? 'var(--ok)' : 'var(--bad)'} fillOpacity={0.4} />
            <text x={X0 - 8} y={112} textAnchor="end" fontSize="13" fontWeight={700}>{`${kN(after)} kN`}</text>
            {!slack && (
              <g>
                <line x1={x(160)} y1={20} x2={x(160)} y2={116} stroke="currentColor" strokeWidth={1.5} strokeDasharray="5 4" />
                <text x={x(160)} y={132} textAnchor="middle" fontSize="12">16.0 kN = 20 % 감소</text>
              </g>
            )}
            <text x={180} y={160} textAnchor="middle" fontSize="14" fontWeight={700}>
              {`감소 ${loss} % → ${slack ? '20 % 규정을 적용하지 않는다' : ok ? '적합' : '부적합'}`}
            </text>
          </svg>
          <Seg label="접속하는 곳" options={[{ value: false, label: '장력이 걸림' }, { value: true, label: '장력이 현저히 작음' }]} value={slack} onChange={setSlack} />
          <Slider label="접속부" min={140} max={200} step={2} value={after} onChange={setAfter} format={(v) => `${kN(v)} kN`} />
          <p className="fig-note">
            {slack ? '전선에 걸리는 장력이 전선의 세기에 비해 현저히 작으면 세기의 조건을 따지지 않는다. 전기저항의 조건은 그대로다.' : ok ? '감소가 20 % 에 못 미친다.' : '감소가 20 % 이상이다. 꼭 20 % 인 것도 걸린다.'}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
