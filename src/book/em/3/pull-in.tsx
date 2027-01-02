import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { arrowLength, ER, inserted, pull, type Supply } from './pull.math';

const KINDS = [{ value: 'Q', label: '충전 뒤 전원을 뗌' }, { value: 'V', label: '전원을 이은 채' }] as const;
/** 판의 왼쪽, 길이, 두 판의 안쪽 면 */
const [X, L, TOP, BOT] = [36, 154, 40, 86];
const num = (v: number) => v.toFixed(2);

/** 유전체는 어느 경우에나 안으로 끌린다. 전원이 이어져 있으면 저장 에너지가 느는데도 전원이 두 몫을 준다 */
export default function PullIn() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(9, host);
  useTime(clock);
  const [supply, setSupply] = useState<Supply>('Q');
  const x = inserted(clock.phase);
  const v = pull(x, supply);
  // 유전체의 오른쪽 끝에서 들어온다
  const edge = X + L - L * x;
  // 화살표의 길이는 힘에 비례한다. 짧으면 촉도 줄인다
  const arrow = arrowLength(v.F);
  const head = Math.min(11, arrow);
  const rows = [
    ['용량 C', v.C, 'var(--accent)'],
    ['저장 에너지 W', v.W, 'var(--accent)'],
    ['힘 F', v.F, 'var(--force)'],
  ] as const;
  const works = [
    ['전원이 준 일', v.source],
    ['저장 에너지의 변화', v.dW],
    ['유전체가 받은 일', v.work],
  ] as const;
  return (
    <FigFrame title="유전체가 끌려 들어가는 힘" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="전원" options={KINDS} value={supply} onChange={setSupply} />
          <svg className="viz-svg" viewBox="0 0 360 112" role="img" aria-label="평행판 사이로 오른쪽에서 유전체판이 들어가고, 유전체가 왼쪽으로 끌리는 힘의 화살표">
            <rect x={edge} y={TOP + 3} width={L} height={BOT - TOP - 6} fill="var(--accent)" fillOpacity={0.22} stroke="var(--accent)" />
            <path d={`M${X} ${TOP - 2}H${X + L}`} stroke="var(--pole-n)" strokeWidth={6} fill="none" />
            <path d={`M${X} ${BOT + 2}H${X + L}`} stroke="var(--pole-s)" strokeWidth={6} fill="none" />
            {/* 유전체 속에서 앞 끝을 향해, 곧 판 안쪽으로 끄는 힘 */}
            {arrow > 0 && (
              <g>
                <path d={`M${edge + 4 + arrow} 63H${edge + 4 + head}`} stroke="var(--force)" strokeWidth={5} fill="none" />
                <path d={`M${edge + 4} 63L${edge + 4 + head} ${63 - head * 0.73}L${edge + 4 + head} ${63 + head * 0.73}Z`} fill="var(--force)" />
              </g>
            )}
            <g fontSize="12" fill="var(--text)">
              <text x={X - 6} y={TOP + 2} textAnchor="end" fill="var(--pole-n)">+판</text>
              <text x={X - 6} y={BOT + 6} textAnchor="end" fill="var(--pole-s)">−판</text>
              <text x={X} y={22} fill="var(--force)">{x < 1 ? `유전체를 끄는 힘 ${num(v.F)}배` : '다 들어가 끄는 힘이 0이다'}</text>
              <text x={X} y={108} fill="var(--muted)">{`들어간 길이 ${Math.round(x * 100)}%`}</text>
              <text x={356} y={108} textAnchor="end" fill="var(--accent)">{`비유전율 ${ER}`}</text>
            </g>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 160" role="img" aria-label="용량, 저장 에너지, 힘의 막대와 전원이 준 일, 에너지의 변화, 유전체가 받은 일">
            <g fontSize="12" fill="var(--text)">
              {rows.map(([name, val, color], i) => (
                <g key={name}>
                  <text x={4} y={15 + i * 21}>{svgSub(name)}</text>
                  <rect x={112} y={5 + i * 21} width={val * 48} height={12} fill={color} />
                  <text x={356} y={15 + i * 21} textAnchor="end">{`${num(val)}배`}</text>
                </g>
              ))}
              <path d="M4 70H356" stroke="var(--line)" fill="none" />
              <text x={4} y={88} fill="var(--muted)">일의 셈(처음 저장 에너지 = 1)</text>
              {works.map(([name, val], i) => (
                <g key={name}>
                  <text x={4} y={110 + i * 22}>{name}</text>
                  {/* 0 의 자리에서 오른쪽은 늘고 왼쪽은 준다 */}
                  <rect x={val < 0 ? 176 + val * 24 : 176} y={100 + i * 22} width={Math.abs(val) * 24} height={12} fill="var(--flow)" />
                  <text x={356} y={110 + i * 22} textAnchor="end">{num(val).replace('-', '−')}</text>
                </g>
              ))}
              <path d="M176 96V160" stroke="var(--muted)" fill="none" />
            </g>
          </svg>
          <TimeBar clock={clock} label="들어간 길이" format={(q) => `${Math.round(inserted(q) * 100)}%`} />
          <p className="fig-note">
            {supply === 'Q'
              ? '전원이 없다. 저장 에너지가 줄어 끄는 일이 된다. 힘은 들어갈수록 약해지고, 다 들어가면 0이다.'
              : '전원이 두 몫의 일을 해 저장과 끄는 일에 나뉜다. 힘은 들어가는 동안 일정하고, 다 들어가면 0이다.'}
            {' '}1배는 막 넣기 시작할 때다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
