import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { equivalentPi, receiving, riseApprox, shownPercent } from './long-line.math';

/** 전압 눈금: 60 % 아래는 잘라 냈다 */
const vx = (v: number) => 62 + (v - 0.6) * 300;
const [Y_R, Y_D, Y_S] = [40, 74, 108];
const s = makeScale({ x0: 40, x1: 344, y0: 20, y1: 118 }, [0, 600], [0, 40]);
/** 600 km 의 콘덴서 전류를 화살표 길이 34 로 */
const I_SCALE = 34 / equivalentPi(600, 0).cap;

/** 충전전류가 직렬 리액턴스에 만드는 전압은 수전단 전압과 반대 방향이라, 송전단 전압이 그만큼 작다. 이 차이는 거리의 제곱으로 커진다 */
export default function Ferranti() {
  const [l, setL] = useState(300);
  const [q, setQ] = useState(0);
  const m = equivalentPi(l, q / 100);
  const er = receiving(l, q / 100);
  const shown = shownPercent(l, q / 100);
  // 전류 화살표의 길이는 전류에 비례한다
  const ic = m.cap * I_SCALE;
  const il = m.reactor * I_SCALE;
  const brk = (y: number) => <path d={`M46 ${y + 6}L51 ${y - 6}M52 ${y + 6}L57 ${y - 6}`} fill="none" stroke="var(--muted)" strokeWidth={1.4} />;
  const gap = vx(er) - vx(1);
  return (
    <FigFrame title="페란티 현상의 벡터와 거리">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 134" role="img" aria-label="수전단 전압에 리액턴스의 전압을 더하면 그보다 작은 송전단 전압이 된다">
            <line x1={40} y1={Y_R} x2={vx(er) - 8} y2={Y_R} stroke="var(--text)" strokeWidth={2.4} />
            <Arrow x1={vx(er) - 12} y1={Y_R} x2={vx(er)} y2={Y_R} color="var(--text)" width={2.4} />
            {gap > 1 && <Arrow x1={vx(er)} y1={Y_D} x2={vx(1)} y2={Y_D} color="var(--ph-c)" width={2.4} />}
            <line x1={vx(er)} y1={Y_R} x2={vx(er)} y2={Y_D} stroke="var(--line)" strokeDasharray="3 3" />
            <line x1={vx(1)} y1={Y_D} x2={vx(1)} y2={Y_S} stroke="var(--line)" strokeDasharray="3 3" />
            <line x1={40} y1={Y_S} x2={vx(1) - 8} y2={Y_S} stroke="var(--text)" strokeWidth={2.4} />
            <Arrow x1={vx(1) - 12} y1={Y_S} x2={vx(1)} y2={Y_S} color="var(--text)" width={2.4} />
            {brk(Y_R)}{brk(Y_S)}
            <Arrow x1={20} y1={Y_D} x2={20} y2={Y_D - ic} color="var(--flow)" width={2.2} />
            {q > 0 && <Arrow x1={28} y1={Y_D} x2={28} y2={Y_D + il} color="var(--flow)" width={2.2} dashed />}
            <text x={8} y={Y_D - ic - 6} fontSize="13" fill="var(--flow)">{svgSub('I_C')}</text>
            {q > 0 && <text x={30} y={Y_D + il + 15} fontSize="13" fill="var(--flow)">{svgSub('I_L')}</text>}
            <text x={70} y={Y_R - 10} fontSize="13" fill="var(--text)">{svgSub(`E_r ${shown.er}%`)}</text>
            <text x={Math.max(vx(er), vx(1))} y={Y_D - 9} textAnchor="end" fontSize="13" fill="var(--ph-c)">{svgSub(`jXI ${shown.drop}%`)}</text>
            <text x={70} y={Y_S + 20} fontSize="13" fill="var(--text)">{svgSub('E_s 100%')}</text>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 152" role="img" aria-label="선로 길이에 따른 수전단 전압의 오름">
            <Axes s={s} xTicks={[0, 200, 400, 600]} yTicks={[0, 20, 40]} xLabel="길이 [km]" yLabel="수전단 전압의 오름 [%]" />
            <path d={s.path((d) => riseApprox(d) * (1 - 2 * (q / 100)) * 100)} fill="none" stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="6 4" />
            <path d={s.path((d) => (receiving(d, q / 100) - 1) * 100)} fill="none" stroke="var(--text)" strokeWidth={2.4} />
            <circle cx={s.x(l)} cy={s.y((er - 1) * 100)} r={4.5} fill="var(--text)" />
          </svg>
          <div className="fig-body">
            <Slider label="선로 길이" min={100} max={600} step={20} value={l} onChange={setL} format={(v) => `${v} km`} />
            <Slider label="분로리액터" min={0} max={50} step={5} value={q} onChange={setQ} format={(v) => `${v}%`} />
            <p className="fig-note">
              <strong>{`수전단 전압은 ${shown.drop}% 높다.`}</strong>
              {' 아래 굵은 선과 점은 고르게 퍼진 선로, 점선은 거리의 제곱 어림이다. 벡터는 등가 π회로로 그렸고 60% 아래를 잘라 냈다. 리액터의 %는 선로 전체의 충전용량에 견준 값이다.'}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
