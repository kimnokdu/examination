import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { onAxis, pair } from './current.math';

const [CX, CY, U] = [76, 92, 54]; // 고리의 중심과 반지름 a 의 픽셀
const K = 36; // 고리 중심에서 조각 하나가 만드는 자계의 길이
const s = makeScale({ x0: 40, x1: 340, y0: 24, y1: 92 }, [0, 3], [0, 1]);
const ratio = (x: number) => onAxis(1, 1, x) / onAxis(1, 1, 0);

/** 고리에서 마주 보는 두 조각의 자계는 옆으로 향한 몫이 지워지고 축 쪽의 몫만 남는다. 멀어지면 빠르게 준다 */
export default function AxisField() {
  const [x, setX] = useState(1);
  const px = CX + x * U;
  const [up, down] = pair(x);
  const mark = (y: number, out: boolean) => (
    <g>
      <circle cx={CX} cy={y} r={8} fill="var(--surface)" stroke="var(--flow)" strokeWidth={2} />
      {out ? <circle cx={CX} cy={y} r={3} fill="var(--flow)" /> : <path d={`M${CX - 5} ${y - 5}L${CX + 5} ${y + 5}M${CX - 5} ${y + 5}L${CX + 5} ${y - 5}`} stroke="var(--flow)" strokeWidth={2} fill="none" />}
    </g>
  );
  return (
    <FigFrame title="둥근 전류의 축 위 자계">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 182" role="img" aria-label="옆에서 본 고리와 축 위의 점, 위아래 두 조각이 만드는 자계와 그 합">
            <path d={`M20 ${CY}H346`} stroke="var(--line)" strokeWidth={1.4} fill="none" />
            <ellipse cx={CX} cy={CY} rx={13} ry={U} fill="none" stroke="var(--m-copper)" strokeWidth={3.5} />
            <path d={`M${CX} ${CY - U}L${px} ${CY}L${CX} ${CY + U}`} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
            {mark(CY - U, true)}{mark(CY + U, false)}
            <Arrow x1={px} y1={CY} x2={px + K * (up[0] + down[0])} y2={CY} color="var(--ph-b)" width={4.5} head={13} />
            <Arrow x1={px} y1={CY} x2={px + K * up[0]} y2={CY - K * up[1]} color="var(--ph-b)" width={1.8} />
            <Arrow x1={px} y1={CY} x2={px + K * down[0]} y2={CY - K * down[1]} color="var(--ph-b)" width={1.8} dashed />
            <circle cx={px} cy={CY} r={3.5} fill="var(--text)" />
            <g fontSize="12">
              <text x={CX - 20} y={CY - U + 4} textAnchor="end" fill="var(--flow)">앞으로</text>
              <text x={CX - 20} y={CY + U + 4} textAnchor="end" fill="var(--flow)">뒤로</text>
              <text x={346} y={18} textAnchor="end" fill="var(--ph-b)">위 조각의 자계(가는 선)</text>
              <text x={346} y={36} textAnchor="end" fill="var(--ph-b)">아래 조각의 자계(점선)</text>
              <text x={346} y={54} textAnchor="end" fontWeight={700} fill="var(--ph-b)">굵은 화살표: 둘의 합</text>
              <text x={CX + 24} y={174} fill="var(--muted)">고리를 옆에서 본 모습. 가운데 줄이 축이다.</text>
            </g>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 126" role="img" aria-label="축 위의 거리에 따른 자계의 크기">
            <Axes s={s} xTicks={[0, 1, 2, 3]} yTicks={[0, 0.5, 1]} yLabel="자계 H (중심이 1)" xLabel="중심에서 축을 따라 간 거리 x" fmtX={(v) => (v === 0 ? '0' : v === 1 ? 'a' : `${v}a`)} />
            <path d={s.path(ratio)} fill="none" stroke="var(--ph-b)" strokeWidth={2.6} />
            <circle cx={s.x(x)} cy={s.y(ratio(x))} r={5} fill="var(--ph-b)" />
          </svg>
          <Slider label="거리 x" min={0} max={3} step={0.1} value={x} onChange={setX} format={(v) => (v === 0 ? '0' : `${v.toFixed(1)}a`)} />
          <p className="fig-note">자계는 중심의 <strong>{Math.round(ratio(x) * 100)}%</strong>다. {x === 0 ? '두 조각의 자계가 모두 축을 따라 겹쳐 있어 그대로 더해진다.' : x < 0.5 ? '두 화살표가 조금 벌어져 축에 수직인 몫이 지워지기 시작한다.' : x > 1.6 ? '화살표가 아주 짧아져 점에 묻힌다. 거리가 멀어진 데다 축 쪽의 몫도 줄었기 때문이다.' : '두 화살표에서 축에 수직인 몫은 서로 지워지고 축 쪽의 몫만 남는다.'}</p>
        </div>
      )}
    </FigFrame>
  );
}
