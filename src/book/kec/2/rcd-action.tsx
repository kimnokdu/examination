import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Ground, Sym } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { Line } from './parts/Line';
import { LEAK_AT, zct, type Path, type Zct } from './shock.math';

const PATHS = [{ value: 'ground', label: '대지로 샘(지락)' }, { value: 'both', label: '두 선에 함께 닿음' }] as const;

/** 선의 높이: L, N, 대지 */
const [YL, YN, YG] = [34, 74, 122];
/** 단면의 가운데 */
const [CX, CY] = [70, 214];
/** 막대의 가운데와 반쪽 길이 */
const [MID, HALF] = [252, 80];

/** (x, y) 에서 dir(1 오른쪽·아래, −1 반대) 쪽을 보는 화살촉 */
function Head({ x, y, dir, down = false, color }: { x: number; y: number; dir: number; down?: boolean; color: string }) {
  const d = down ? `M${x - 5} ${y - 5 * dir}L${x} ${y + 5 * dir}L${x + 5} ${y - 5 * dir}Z` : `M${x - 5 * dir} ${y - 5}L${x + 5 * dir} ${y}L${x - 5 * dir} ${y + 5}Z`;
  return <path d={d} fill={color} stroke="var(--surface)" strokeWidth={1} />;
}

/** 지면으로 들어감(×)과 지면에서 나옴(•) */
function Through({ x, into }: { x: number; into: number }) {
  return (
    <g>
      <circle cx={x} cy={CY} r={9} fill="var(--surface)" stroke="var(--flow)" strokeWidth={2} />
      {into > 0 && <path d={`M${x - 4} ${CY - 4}L${x + 4} ${CY + 4}M${x + 4} ${CY - 4}L${x - 4} ${CY + 4}`} stroke="var(--flow)" strokeWidth={2} fill="none" />}
      {into < 0 && <circle cx={x} cy={CY} r={3} fill="var(--flow)" />}
    </g>
  );
}

function Bar({ y, value, full, color, name }: { y: number; value: number; full: number; color: string; name: string }) {
  const w = (Math.max(-full, Math.min(full, value)) / full) * HALF;
  return (
    <g>
      <text x={MID} y={y - 6} fontSize="12" textAnchor="middle" fill="var(--text)">{name}</text>
      <rect x={MID - HALF} y={y} width={2 * HALF} height={12} fill="none" stroke="var(--line)" strokeWidth={1} />
      <rect x={Math.min(MID, MID + w)} y={y} width={Math.abs(w)} height={12} fill={color} />
      <path d={`M${MID} ${y - 2}V${y + 14}`} stroke="var(--muted)" strokeWidth={1.4} />
    </g>
  );
}

function Circuit({ s, path }: { s: Zct; path: Path }) {
  const leaking = s.phase !== 'normal' && !s.open;
  const sign = Math.abs(s.iL) < 1e-6 ? 0 : Math.sign(s.iL);
  return (
    <g>
      {/* 전원과 전원 접지 */}
      <Line kind="L1" d={`M26 ${YL}H48M88 ${YL}H318`} />
      <Line kind="N" d={`M26 ${YN}H48M88 ${YN}H318`} />
      <Sym kind="L" x={26} y={YL} rot={90} len={YN - YL} />
      <path d={`M26 ${YN}V${YG - 16}`} stroke="var(--text)" strokeWidth={1.8} fill="none" />
      <Ground x={26} y={YG - 16} />
      <text x={20} y={16} fontSize="12" fill="var(--text)">전원</text>
      {/* 차단 접점 둘 */}
      <Sym kind={s.open ? 'S' : 'ON'} x={48} y={YL} len={40} />
      <Sym kind={s.open ? 'S' : 'ON'} x={48} y={YN} len={40} />
      <text x={68} y={16} fontSize="12" textAnchor="middle" fill={s.open ? 'var(--bad)' : 'var(--text)'}>{s.open ? '열림' : '닫힘'}</text>
      {/* 영상변류기와 검출부 */}
      <ellipse cx={136} cy={(YL + YN) / 2} rx={9} ry={31} fill="none" stroke="var(--text)" strokeWidth={3.5} />
      <text x={136} y={16} fontSize="12" textAnchor="middle" fill="var(--text)">영상변류기</text>
      <path d={`M136 ${(YL + YN) / 2 + 31}V102H116`} stroke="var(--text)" strokeWidth={1.8} fill="none" />
      <rect x={72} y={92} width={44} height={20} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.4} />
      <text x={94} y={106} fontSize="12" textAnchor="middle" fill="var(--text)">검출</text>
      <path d={`M72 102H68V${YL + 4}`} stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="4 3" fill="none" />
      {/* 부하 */}
      <rect x={270} y={22} width={72} height={64} rx={4} fill="none" stroke="var(--muted)" strokeWidth={2} />
      <Sym kind="Z" x={318} y={YL} rot={90} len={YN - YL} />
      <text x={306} y={16} fontSize="12" textAnchor="middle" fill="var(--text)">부하</text>
      {/* 대지 */}
      <path d={`M48 ${YG}H354`} stroke="var(--muted)" strokeWidth={1.4} />
      <text x={354} y={YG - 5} fontSize="12" textAnchor="end" fill="var(--muted)">대지</text>
      {s.phase !== 'normal' && path === 'ground' && (
        <g>
          <path d={`M26 ${YG}H48`} stroke="var(--muted)" strokeWidth={1.4} />
          <path d={`M230 ${YL}V${YG}H26`} stroke="var(--bad)" strokeWidth={s.open ? 1.2 : 2.6} strokeDasharray="5 4" fill="none" />
          <text x={224} y={YG - 22} fontSize="12" textAnchor="end" fill="var(--bad)">새는 곳</text>
          {leaking && sign !== 0 && <><Head x={230} y={100} dir={sign} down color="var(--bad)" /><Head x={180} y={YG} dir={-sign} color="var(--bad)" /></>}
        </g>
      )}
      {s.phase !== 'normal' && path === 'both' && (
        <g>
          <rect x={223} y={42} width={14} height={24} fill="var(--surface)" stroke="var(--bad)" strokeWidth={2.4} />
          <path d={`M230 ${YL}V42M230 66V${YN}`} stroke="var(--bad)" strokeWidth={2.4} fill="none" />
          <text x={217} y={58} fontSize="12" textAnchor="end" fill="var(--bad)">사람</text>
        </g>
      )}
      {sign !== 0 && <><Head x={184} y={YL} dir={sign} color="var(--flow)" /><Head x={184} y={YN} dir={-sign} color="var(--flow)" /></>}
      <text x={164} y={YL - 7} fontSize="13" fill="var(--text)">L</text>
      <text x={164} y={YN - 7} fontSize="13" fill="var(--text)">N</text>
    </g>
  );
}

function Drawing({ clock, path }: { clock: Clock; path: Path }) {
  const t = useTime(clock);
  const q = (t / clock.period) % 1;
  const s = zct(q, path);
  const sum = Math.abs(s.residual) < 1e-9 ? 0 : s.residual;
  /** L 은 지면으로 들어갈 때, N 은 나올 때가 양 */
  const into = (v: number) => (Math.abs(v) < 1e-6 ? 0 : Math.sign(v));
  /** 단면 둘레의 화살촉: 합이 양이면 시계 방향 */
  const turn = Math.sign(sum);
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 286" role="img" aria-label="영상변류기를 지나는 두 전류가 만드는 자속과 그 합">
        <Circuit s={s} path={path} />
        <path d="M6 134H354" stroke="var(--line)" strokeWidth={1} />
        <text x={CX} y={153} fontSize="12" textAnchor="middle" fill="var(--text)">고리의 단면</text>
        <circle cx={CX} cy={CY} r={42} fill="none" stroke="var(--muted)" strokeWidth={14} opacity={0.4} />
        <circle cx={CX} cy={CY} r={49} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
        <circle cx={CX} cy={CY} r={35} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
        {turn !== 0 && [0, 90, 180, 270].map((a) => {
          const [c, n] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
          const [x, y] = [CX + 42 * c, CY + 42 * n];
          // 화면에서 시계 방향의 접선은 (−sin, cos)
          const [dx, dy] = [-n * turn, c * turn];
          return <path key={a} d={`M${x + 7 * dx} ${y + 7 * dy}L${x - 5 * dx - 6 * c} ${y - 5 * dy - 6 * n}L${x - 5 * dx + 6 * c} ${y - 5 * dy + 6 * n}Z`} fill="var(--ph-b)" />;
        })}
        <Through x={CX - 14} into={into(s.iL)} />
        <Through x={CX + 14} into={-into(s.iN)} />
        <text x={CX - 14} y={CY + 24} fontSize="12" textAnchor="middle" fill="var(--text)">L</text>
        <text x={CX + 14} y={CY + 24} fontSize="12" textAnchor="middle" fill="var(--text)">N</text>
        <Bar y={160} value={s.iL} full={15} color="var(--ph-b)" name="L 전류가 만드는 자속" />
        <Bar y={198} value={-s.iN} full={15} color="var(--ph-b)" name="N 전류가 만드는 자속" />
        <Bar y={244} value={sum} full={0.05} color="var(--bad)" name="두 자속의 합(300배로 키움)" />
        <text x={MID - HALF} y={274} fontSize="12" fill="var(--muted)">← 반시계</text>
        <text x={MID + HALF} y={274} fontSize="12" textAnchor="end" fill="var(--muted)">시계 →</text>
      </svg>
      <p className="fig-note" style={{ minHeight: '5.4em' }}>
        L <b>{s.rmsL.toFixed(2)} A</b>, N <b>{s.rmsN.toFixed(2)} A</b>, 차 <b>{Math.round((s.rmsL - s.rmsN) * 1000)} mA</b>(실효값)<br />
        {s.phase === 'normal' ? '정상: 두 자속은 크기가 같고 방향이 반대라 합이 0이다.'
          : path === 'both' ? '두 선으로 드나드니 합이 0이다. 이 차단기는 알아채지 못한다.'
            : s.open ? '검출부가 접점을 열었다. 전류가 모두 끊겼다.' : '대지로 샌 만큼 L이 더 크다. 남은 자속이 검출부를 움직인다.'}
      </p>
    </>
  );
}

/** 영상변류기에서 두 전류의 자속이 지워지다가 누설이 생기면 남고, 두 선에 함께 닿은 전류는 남지 않음을 보인다 */
export default function RcdAction() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  const [path, setPath] = useState<Path>('ground');
  /** 누설 전에는 두 길의 그림이 같으므로, 길을 고르면 누설이 시작되는 때로 옮겨 보인다 */
  const choose = (v: Path) => {
    setPath(v);
    if (clock.phase < LEAK_AT) clock.seek(LEAK_AT);
  };
  return (
    <FigFrame title="누전차단기의 움직임" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="새는 길" options={PATHS} value={path} onChange={choose} />
          <Drawing clock={clock} path={path} />
          <TimeBar clock={clock} format={(q) => (q < 0.4 ? '정상' : q < 0.8 ? '누설' : '그 뒤')} label="시간" />
          <p className="fig-note">교류라 전류의 방향이 계속 바뀐다. 단면은 전원 쪽에서 부하 쪽으로 본 것으로 ×는 들어감, •는 나옴이다. 시간은 아주 느리게 늘였고, 부하 10 A와 새는 전류 30 mA는 보기 값이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
