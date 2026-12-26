import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { boosted, residual } from './ground.math';

const plot = makeScale({ x0: 40, x1: 340, y0: 24, y1: 170 }, [-30, 30], [0, 70]);

/** 정전용량이 조금만 어긋나도 공진에 가까우면 중성점 전압이 크게 부풀고, 합조도를 벗어나게 하면 준다 */
export default function ResidualVoltage() {
  const [k, setK] = useState(6);
  const [over, setOver] = useState(10);
  const en = residual(k / 100) * 100;
  const vn = boosted(k / 100, over / 100) * 100;
  const side = over > 0 ? '과보상' : over < 0 ? '부족보상' : '완전 공진';
  return (
    <FigFrame title="잔류전압과 직렬공진">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 204" role="img" aria-label="합조도에 따른 중성점 전압의 그래프. 합조도 0에서 가장 높다">
            <Axes s={plot} xTicks={[-30, -20, -10, 0, 10, 20, 30]} yTicks={[0, 20, 40, 60]} xLabel="합조도 [%]" yLabel="중성점 전압 [상전압의 %]" />
            <path d={plot.path((p) => boosted(k / 100, p / 100) * 100, -30, 30, 240)} fill="none" stroke="var(--text)" strokeWidth={2.2} />
            <path d={`M40 ${plot.y(en)}H340`} stroke="var(--muted)" strokeDasharray="5 4" />
            <line x1={plot.x(over)} y1={48} x2={plot.x(over)} y2={170} stroke="var(--muted)" strokeDasharray="3 3" />
            <circle cx={plot.x(over)} cy={plot.y(vn)} r={4} fill="currentColor" />
            <Txt x={46} y={42} anchor="start" color="var(--muted)">부족보상</Txt>
            <Txt x={334} y={42} anchor="end" color="var(--muted)">과보상</Txt>
          </svg>
          <div className="fig-body">
            <Slider label="C_a가 큰 몫" min={0} max={10} step={1} value={k} onChange={setK} format={(v) => `${v} %`} />
            <Slider label="합조도" min={-30} max={30} step={5} value={over} onChange={setOver} format={(v) => `${minus(v)} %`} />
            <p className="fig-note">
              <strong>{`잔류전압 ${en.toFixed(1)} %, 중성점 전압 ${vn.toFixed(1)} %`}</strong><br />
              {`${side}이다. 가로 점선이 잔류전압, 곡선이 리액터에 걸리는 전압이다.`}<br />
              대지로 새는 손실을 조금 넣었다. 손실이 없으면 0 %에서 끝없이 커진다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
