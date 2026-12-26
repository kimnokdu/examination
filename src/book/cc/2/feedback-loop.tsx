import { useState } from 'react';
import { RichText } from '../../../components/RichText';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { minus } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { closed } from './blocks.math';
import { Block, Signal, Sum, Takeoff } from './parts/diagram';

const num = (v: number) => minus(Number(v.toFixed(3)));
/** 막대 눈금의 끝 */
const TOP = 6;

/** 전향 이득 G 를 키우면 C/R 가 1/H 에 다가가고, 정궤환은 GH 가 1에 가까워질수록 걷잡을 수 없이 커진다는 것을 알게 된다 */
export default function FeedbackLoop() {
  const [sign, setSign] = useState<-1 | 1>(-1);
  const [G, setG] = useState(2);
  const [H, setH] = useState(0.5);
  const loop = G * H;
  const gone = sign === 1 && loop >= 1 - 1e-9;
  const T = gone ? null : closed(G, H, sign);
  const C = T;
  const B = C === null ? null : H * C;
  const E = B === null ? null : 1 + sign * B;
  const val = (v: number | null) => (v === null ? '?' : num(v));
  const bar = (v: number) => 40 + (Math.min(v, TOP) / TOP) * 280;
  return (
    <FigFrame title="궤환 접속에 신호를 넣어 보기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 162" role="img" aria-label={`전향 블록 G와 궤환 블록 H의 ${sign < 0 ? '부궤환' : '정궤환'} 접속. 입력 R을 1로 두었을 때의 각 신호`}>
            <Signal pts={[[14, 56], [70, 56]]} />
            <Sum x={79} y={56} />
            <Signal pts={[[88, 56], [152, 56]]} />
            <Block x={185} y={56} w={66} num={`G = ${G}`} />
            <Signal pts={[[218, 56], [346, 56]]} />
            <Takeoff x={274} y={56} />
            <Signal pts={[[274, 56], [274, 122], [218, 122]]} />
            <Block x={185} y={122} w={66} num={`H = ${H}`} />
            <Signal pts={[[152, 122], [79, 122], [79, 65]]} />
            <Txt x={38} y={46}>R = 1</Txt>
            <Txt x={62} y={74}>+</Txt>
            <Txt x={90} y={80} size={15}>{sign < 0 ? '−' : '+'}</Txt>
            <Txt x={122} y={46} color="var(--ph-a)">{`E = ${val(E)}`}</Txt>
            <Txt x={312} y={46} color="var(--ph-b)">{`C = ${val(C)}`}</Txt>
            <Txt x={115} y={140} color="var(--ph-c)">{`B = ${val(B)}`}</Txt>
          </svg>
          <p className="fig-note" style={{ textAlign: 'center', minHeight: '3.6em' }} aria-live="polite">
            <RichText text={gone
              ? `$GH=${num(loop)}$ 이 1 이상이다. 한 바퀴 돌아온 신호가 줄지 않아 끝없이 쌓인다. ${G === 1 ? 'H를 0.9 아래로 낮춰 보자.' : 'G를 1로 두고 H를 0.5에서 0.9까지 키워 보자.'}`
              : `$GH=${num(loop)},\\quad \\dfrac CR=\\dfrac{${G}}{1${sign < 0 ? '+' : '-'}${num(loop)}}=${num(T!)}$`} />
          </p>
          <svg className="viz-svg" viewBox="0 0 360 74" role="img" aria-label="C/R의 크기를 G, 1/H와 견주는 막대">
            <line x1={40} y1={8} x2={40} y2={48} stroke="var(--muted)" />
            {T !== null && <rect x={40} y={20} width={bar(T) - 40} height={18} fill="var(--ph-b)" />}
            {T !== null && T > TOP && <path d="M322 20L332 29L322 38Z" fill="var(--ph-b)" />}
            {sign < 0 && (
              <g>
                <line x1={bar(1 / H)} y1={10} x2={bar(1 / H)} y2={48} stroke="var(--text)" strokeWidth={2} strokeDasharray="5 3" />
                <Txt x={bar(1 / H)} y={62}>{`1/H = ${num(1 / H)}`}</Txt>
              </g>
            )}
            <Txt x={32} y={33} anchor="end">C/R</Txt>
            <Txt x={32} y={13} anchor="end" color="var(--muted)">0</Txt>
            <line x1={bar(TOP)} y1={52} x2={bar(TOP)} y2={60} stroke="var(--muted)" />
            <Txt x={bar(TOP)} y={72} color="var(--muted)">{String(TOP)}</Txt>
          </svg>
          <Seg label="궤환" options={[{ value: -1, label: '부궤환' }, { value: 1, label: '정궤환' }]} value={sign} onChange={setSign} />
          <Slider label="전향 이득 G" min={1} max={40} step={1} value={G} onChange={setG} />
          <Slider label="궤환 이득 H" min={0.2} max={1} step={0.1} value={H} onChange={(v) => setH(Number(v.toFixed(1)))} />
        </div>
      )}
    </FigFrame>
  );
}
