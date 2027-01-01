import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { face, type Face } from './pull.math';

const KINDS = [{ value: 'perp', label: '경계에 수직' }, { value: 'para', label: '경계에 평행' }] as const;
/** 경계의 자리, 두 쪽의 너비, 그림의 위아래 */
const [MID, HALF, TOP, BOT] = [180, 164, 24, 136];
/** 힘 화살표의 가장 긴 길이 */
const FULL = 112;
const num = (v: number) => String(Number(v.toFixed(2))).replace('-', '−');

/** from 에서 to 까지의 가로 화살표 */
function Push({ from, to, y, color, w = 3 }: { from: number; to: number; y: number; color: string; w?: number }) {
  const len = Math.abs(to - from);
  if (len < 1) return null;
  const s = Math.sign(to - from);
  const head = Math.min(9, len);
  return (
    <g>
      <path d={`M${from} ${y}H${to - s * head}`} stroke={color} strokeWidth={w} fill="none" />
      <path d={`M${to} ${y}L${to - s * head} ${y - head * 0.65}L${to - s * head} ${y + head * 0.65}Z`} fill={color} stroke="none" />
    </g>
  );
}

/** 전계가 수직이든 평행이든 경계면은 유전율이 큰 쪽에서 작은 쪽으로 힘을 받는다 */
export default function FaceForce() {
  const [kind, setKind] = useState<Face>('perp');
  const [e1, setE1] = useState(5);
  const [e2, setE2] = useState(2);
  const perp = kind === 'perp';
  const f = face(kind, e1, e2);
  const unit = FULL / (perp ? 1 : 8);
  const [l, r] = [f.left * unit, f.right * unit];
  const net = f.net * unit;
  return (
    <FigFrame title="경계면이 받는 힘">
      {() => (
        <div className="fig-body">
          <Seg label="전계의 방향" options={KINDS} value={kind} onChange={setKind} />
          <svg className="viz-svg" viewBox="0 0 360 250" role="img" aria-label="두 유전체의 경계면과 전속선, 양쪽이 경계에 주는 힘과 그 차인 알짜 힘">
            <rect x={MID - HALF} y={TOP} width={HALF} height={BOT - TOP} fill="var(--accent)" fillOpacity={0.03 + e1 * 0.025} />
            <rect x={MID} y={TOP} width={HALF} height={BOT - TOP} fill="var(--accent)" fillOpacity={0.03 + e2 * 0.025} />
            {perp
              // 수직: 전속선이 경계를 끊기지 않고 건넌다
              ? [48, 80, 112].map((y) => (
                <g key={y}>
                  <path d={`M${MID - HALF} ${y}H${MID + HALF}`} stroke="var(--ph-a)" strokeWidth={1.2} fill="none" />
                  <path d={`M${MID + 110} ${y}L${MID + 102} ${y - 4}L${MID + 102} ${y + 4}Z`} fill="var(--ph-a)" />
                </g>
              ))
              // 평행: 전속선의 수가 유전율에 비례한다
              : ([[MID - HALF, e1], [MID, e2]] as const).map(([x0, n]) => Array.from({ length: n }, (_, i) => {
                const x = x0 + ((i + 0.5) * HALF) / n;
                return (
                  <g key={`${x0}-${i}`}>
                    <path d={`M${x} ${TOP}V${BOT}`} stroke="var(--ph-a)" strokeWidth={1.2} fill="none" />
                    <path d={`M${x} ${TOP + 22}L${x - 4} ${TOP + 14}L${x + 4} ${TOP + 14}Z`} fill="var(--ph-a)" />
                  </g>
                );
              }))}
            <path d={`M${MID} ${TOP}V${BOT}`} stroke="var(--text)" strokeWidth={2.5} fill="none" />
            <g fontSize="12" fill="var(--text)">
              <text x={MID - HALF} y={15}>{svgSub(`1쪽 ε_{s1} = ${e1}`)}</text>
              <text x={MID + HALF} y={15} textAnchor="end">{svgSub(`2쪽 ε_{s2} = ${e2}`)}</text>
              <text x={MID} y={150} textAnchor="middle" fill="var(--muted)">경계면</text>
              <text x={4} y={170}>{perp ? '각 쪽이 제 쪽으로 당긴다(인장)' : '각 쪽이 경계를 민다(압축)'}</text>
              {/* 당길 때는 경계에서 바깥으로, 밀 때는 바깥에서 경계로 */}
              <Push from={perp ? MID : MID - l} to={perp ? MID - l : MID} y={186} color="var(--muted)" />
              <Push from={perp ? MID : MID + r} to={perp ? MID + r : MID} y={186} color="var(--muted)" />
              <path d={`M${MID} 176V196M${MID} 220V240`} stroke="var(--text)" strokeWidth={2} fill="none" />
              <text x={MID - HALF} y={202} fill="var(--muted)">{`1쪽 ${num(f.left)}`}</text>
              <text x={MID + HALF} y={202} textAnchor="end" fill="var(--muted)">{`2쪽 ${num(f.right)}`}</text>
              <Push from={MID} to={MID + net} y={230} color="var(--force)" w={5} />
              <text x={MID + (f.net > 0 ? -8 : 8)} y={234} textAnchor={f.net > 0 ? 'end' : 'start'} fill="var(--force)">
                {f.net === 0 ? '힘이 없다' : `알짜 힘 ${num(Math.abs(f.net))}`}
              </text>
            </g>
          </svg>
          <Slider label="1쪽 비유전율" min={1} max={8} step={1} value={e1} onChange={setE1} />
          <Slider label="2쪽 비유전율" min={1} max={8} step={1} value={e2} onChange={setE2} />
          <p className="fig-note">
            {perp
              ? '선은 전속선이고 양쪽의 D가 같다. 힘의 값은 D²/2ε₀를 1로 본 것이다.'
              : '선은 전속선이고 양쪽의 E가 같다. 힘의 값은 ε₀E²/2를 1로 본 것이다.'}
            {' '}화살표의 길이는 1 m²의 힘에 비례한다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
