import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Unit } from './parts/Unit';
import { fuelEnd } from './reactor.math';

/** 화살촉의 끝과 방향. 끝은 다음 상자의 가장자리에 닿는다 */
const arrows = (recycle: boolean) => [
  [134, 30, 1, 0],
  [254, 30, 1, 0],
  [300, 82, 0, 1],
  [226, 98, -1, 0],
  [106, 98, -1, 0],
  [60, 154, 0, 1],
  ...(recycle ? [[134, 170, 1, 0], [254, 170, 1, 0], [134, 232, 1, 0]] : []),
];
/** 사용후핵연료에서 쓸 물질을 회수해도 처분할 폐기물이 남는다. */
export default function FuelRoute() {
  const [recycle, set] = useState(false);
  const end = fuelEnd(recycle);
  return (
    <FigFrame title="저농축 우라늄 연료가 가는 길">
      {() => (
        <div className="fig-body">
          <Seg
            label="저장 뒤의 선택"
            value={recycle}
            onChange={set}
            options={[
              { value: false, label: '직접 처분' },
              { value: true, label: '재처리' },
            ]}
          />
          <svg
            className="viz-svg"
            viewBox="0 0 360 268"
            role="img"
            aria-label="채광부터 저장까지 이어지고 재처리하면 회수 물질과 폐기물로 갈리는 과정"
          >
            <g stroke="var(--muted)" fill="none" strokeWidth={2}>
              <path d="M106 30 H134 M226 30 H254 M300 46 V82 M254 98 H226 M134 98 H106 M60 114 V154" />
              {recycle && <path d="M106 170 H134 M226 170 H254 M60 186 V232 H134" />}
            </g>
            {arrows(recycle).map(([x, y, dx, dy]) => (
              <path
                key={`${x},${y}`}
                d={`M${x} ${y} L${x - 9 * dx - 5 * dy} ${y - 9 * dy - 5 * dx} L${x - 9 * dx + 5 * dy} ${y - 9 * dy + 5 * dx} Z`}
                fill="var(--muted)"
              />
            ))}
            <Unit x={60} y={30} name="1 채광·정련" tone="muted" />
            <Unit x={180} y={30} name="2 변환·농축" tone="ph-c" />
            <Unit x={300} y={30} name="3 성형가공" tone="ph-b" />
            <Unit x={300} y={98} name="4 원자로" tone="ph-a" />
            <Unit x={180} y={98} name="5 인출" tone="ph-c" />
            <Unit x={60} y={98} name="6 저장" />
            <Unit x={60} y={170} name={'7 ' + end[0]} tone={recycle ? 'ph-c' : 'muted'} />
            {recycle && (
              <>
                <Unit x={180} y={170} name={end[1]} tone="ph-b" />
                <Unit x={300} y={170} name="연료로 재사용" tone="ph-a" />
                <Unit x={180} y={232} name={end[2]} tone="muted" />
              </>
            )}
          </svg>
          <p className="fig-note">
            번호와 화살표를 따라 읽는다.{' '}
            {recycle
              ? '7에서 두 갈래로 나뉜다. 회수 물질은 적합한 연료로 다시 가공해야 한다.'
              : '6에서 식히며 보관한 연료를 재처리 없이 7에서 처분한다.'}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
