import { useState } from 'react';
import { useEase } from '../../../motion/useEase';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { hint, readout, snap, zeroPoint } from './field-zero.math';

const D = 2;
const PAIRS = { same: [4, 1], opposite: [4, -1], equal: [1, 1] } as const;
type Pair = keyof typeof PAIRS;
const NAMES = [{ value: 'same', label: '+4, +1 nC' }, { value: 'opposite', label: '+4, −1 nC' }, { value: 'equal', label: '+1, +1 nC' }] as const;

const px = (x: number) => 88 + 45 * x;
const [MIN, MAX] = [-1, 5.4];
const SCALE = 5; // V/m 마다 5 눈금
const COL = ['var(--ph-a)', 'var(--ph-b)'];
const say = (e: number) => (Number.isNaN(e) ? '정할 수 없다' : Math.abs(e) < 0.005 ? '0' : `${e > 0 ? '→' : '←'} ${Math.abs(e).toFixed(2)} V/m`);

/** 0점이 아닌 자리의 글 */
const HINTS = {
  opposed: '두 전하 사이에서는 두 전계가 서로 반대쪽이다. 크기가 같아지는 곳을 찾으면 된다.',
  aligned: '여기서는 두 전계가 같은 쪽이다. 아무리 크기를 맞추어도 0이 되지 않는다.',
  farther: '바깥에서는 두 전계가 반대쪽이다. 여기는 작은 전하의 전계가 더 크다. 작은 전하에서 더 멀어지면 같아지는 곳이 있다.',
  closer: '바깥에서는 두 전계가 반대쪽이다. 크기까지 같아지려면 작은 전하에 더 가까워야 한다.',
  none: '이쪽 바깥에는 0점이 없다. 작은 전하 쪽 바깥을 보자.',
};

/** 한 줄로 놓인 전계 화살표. 그림을 벗어나면 끝을 겹촉으로 표시한다 */
function Bar({ x, y, e, color, width }: { x: number; y: number; e: number; color: string; width: number }) {
  if (Number.isNaN(e)) return null;
  const s = Math.sign(e);
  const room = s > 0 ? 352 - x : x - 8;
  const len = Math.min(room, Math.abs(e) * SCALE);
  if (len < 1) return <circle cx={x} cy={y} r={2.5} fill={color} />;
  const cut = len < Math.abs(e) * SCALE;
  const h = Math.min(8, len);
  const head = (tip: number) => `M${tip} ${y}L${tip - s * h} ${y - h * 0.6}L${tip - s * h} ${y + h * 0.6}Z`;
  return (
    <g fill={color}>
      <line x1={x} y1={y} x2={x + s * (len - h * 0.8)} y2={y} stroke={color} strokeWidth={width} />
      <path d={head(x + s * len)} />
      {cut && <path d={head(x + s * (len - 7))} />}
    </g>
  );
}

/** 두 전하가 만드는 전계를 더해 0 이 되는 점 찾기 */
export default function FieldZero() {
  const [pair, setPair] = useState<Pair>('same');
  const [x, setX] = useState(1.1);
  const [q1, q2] = PAIRS[pair];
  const zero = zeroPoint(q1, q2, D);
  const [eased] = useEase([x], 0.5);
  const { at, found, e1, e2, sum } = readout(q1, q2, D, eased);
  const onCharge = [0, D].some((c) => Math.abs(at - c) < 0.3);
  const note = onCharge
    ? '전하에 바짝 다가가면 전계가 한없이 커진다. 전하가 놓인 바로 그 자리에서는 세기를 정할 수 없다.'
    : found
    ? `여기서 두 전계의 크기가 같고 방향이 반대라 합이 0이다. 왼쪽 전하에서 ${zero.toFixed(2)} m인 자리다.`
    : HINTS[hint(q1, q2, D, at)];
  return (
    <FigFrame title="전계가 0이 되는 점 찾기">
      {() => (
        <div className="fig-body">
          <Seg label="두 전하" options={NAMES} value={pair} onChange={(v) => setPair(v)} />
          <p className="legend-row">
            {[e1, e2].map((e, i) => <span key={i}><i style={{ background: COL[i] }} />{i ? '오른쪽' : '왼쪽'} 전하의 전계<output>{say(e)}</output></span>)}
            <span><i style={{ background: 'var(--text)' }} />합<output>{say(sum)}</output></span>
          </p>
          <svg className="viz-svg" viewBox="0 0 360 168" role="img" aria-label="두 전하와 한 점에서의 전계 화살표">
            <path d={`M${px(MIN)} 112H${px(0) - 13}M${px(0) + 13} 112H${px(D) - 13}M${px(D) + 13} 112H352`} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
            {[-1, 0, 1, 2, 3, 4, 5].map((m) => <g key={m}>{m !== 0 && m !== D && <line x1={px(m)} y1={112} x2={px(m)} y2={117} stroke="var(--muted)" />}<text x={px(m)} y={157} fontSize="12" textAnchor="middle" fill="var(--muted)">{minus(m)}{m === 5 ? ' m' : ''}</text></g>)}
            <line x1={px(at)} y1={14} x2={px(at)} y2={98} stroke="var(--line)" strokeWidth={1.4} />
            <Bar x={px(at)} y={28} e={e1} color={COL[0]} width={3} />
            <Bar x={px(at)} y={50} e={e2} color={COL[1]} width={3} />
            <Bar x={px(at)} y={76} e={sum} color="var(--text)" width={4.5} />
            {!onCharge && <circle cx={px(at)} cy={112} r={found ? 8 : 5} fill={found ? 'var(--ok)' : 'var(--surface)'} stroke="var(--text)" strokeWidth={2} />}
            {[q1, q2].map((q, i) => (
              <g key={i}>
                <circle cx={px(i * D)} cy={112} r={13} fill={q > 0 ? 'var(--pole-n)' : 'var(--pole-s)'} />
                <text className="on-fill" x={px(i * D)} y={117} fontSize="15" fontWeight={700} textAnchor="middle" fill="#fff">{q > 0 ? '+' : '−'}</text>
                <text x={px(i * D)} y={140} fontSize="13" fontWeight={700} textAnchor="middle" fill="var(--text)">{Math.abs(q)} nC</text>
              </g>
            ))}
          </svg>
          <Slider label="재는 점" min={MIN} max={MAX} step={0.01} value={x} onChange={(v) => setX(snap(v, x, zero))} format={(v) => `${minus(v.toFixed(2))} m`} />
          <button type="button" className="btn" onClick={() => setX(zero)}>0이 되는 점으로 옮기기</button>
          <p className="fig-note">{note}</p>
          <p className="muted small">화살표 끝이 겹촉이면 그림 밖까지 이어진다는 뜻이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
