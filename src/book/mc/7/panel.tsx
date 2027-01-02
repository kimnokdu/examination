import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Coil, Contact, Line } from '../../pw/5/parts/relay';
import { EVENT, panel, RETURN, START, STOP, SHORT, TRIP_HEAT, turned, type Panel, type Trouble } from './panel.math';

const PERIOD = 12;
const X = [26, 50, 74];
const PH = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const CHOICES: { value: Trouble; label: string }[] = [{ value: 'none', label: '정상' }, { value: 'over', label: '과부하' }, { value: 'short', label: '단락' }, { value: 'phase', label: '결상' }, { value: 'outage', label: '정전' }];

function say(k: Trouble, q: number, s: Panel): string {
  if (q < START) return '차단기는 켜져 있고 접촉기는 떨어져 있다. 전동기는 서 있다.';
  if (q < EVENT) return s.i[0] > 1.5 ? '기동 단추로 접촉기가 붙었다. 기동전류가 크지만 짧아서 열동계전기도 차단기도 그냥 지나간다.' : '정격으로 돈다. 단추에서 손을 떼도 접촉기가 자기유지로 붙어 있다.';
  if (k === 'none') return q < STOP ? '정격으로 계속 돈다.' : '정지 단추가 접촉기의 코일을 껐다. 차단기는 켜진 채다.';
  if (k === 'over') return s.mc ? '부하가 무거워져 전류가 1.6배다. 차단기에는 작은 전류라 모른 척한다. 열동계전기의 바이메탈만 데워진다.' : '열동계전기의 접점이 열려 접촉기의 코일이 꺼졌다. 전류를 끊은 것은 접촉기다.';
  if (k === 'short') return s.mccb ? `전류가 정격의 ${SHORT}배로 뛴다.` : '배선용차단기가 바로 열렸다. 열동계전기는 데워질 틈도 없었다. 조작회로의 전원도 함께 끊겨 접촉기가 떨어진다.';
  if (k === 'phase') return s.mc ? 'a상이 끊겼다. 남은 두 선의 전류가 1.9배로 늘어 그 자리의 바이메탈이 데워진다.' : '열동계전기가 접촉기를 껐다. 두 선으로 계속 돌다 타는 것을 막았다.';
  return q < RETURN ? '전원이 끊겨 접촉기가 저절로 떨어졌다.' : '전기가 돌아왔지만 접촉기는 떨어진 채다. 기동 단추를 다시 눌러야 돈다.';
}

function Drawing({ clock, kind }: { clock: Clock; kind: Trouble }) {
  useTime(clock);
  const q = clock.phase;
  const s = panel(kind, q);
  const at = clock.t * 30;
  const fuse = kind === 'phase' && q >= EVENT;
  const a = turned(kind, q) * 2 * Math.PI;
  const fed = s.supply && s.mccb;
  const trunk = fed && s.thr && !s.off && s.mc;
  const big = Math.max(...s.i);
  const heat = Math.min(1, s.heat / TRIP_HEAT);
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 286" role="img" aria-label="왼쪽은 차단기, 접촉기, 열동계전기, 전동기가 이어진 세 선의 주회로, 오른쪽은 접촉기 코일을 켜는 조작회로">
        {X.map((x, i) => {
          const on = s.i[i] > 0;
          const arm = (y: number, shut: boolean) => <path d={shut ? `M${x} ${y}L${x} ${y + 20}` : `M${x} ${y + 20}L${x - 9} ${y + 3}`} stroke={PH[i]} strokeWidth={on ? 4 : 1.8} />;
          return (
            <g key={x}>
              <Line d={`M${x} 18L${x} ${fuse && i === 0 ? 24 : 40}`} live={on} at={at} color={PH[i]} />
              {fuse && i === 0 && <path d={`M${x - 5} 25L${x + 5} 35M${x + 5} 25L${x - 5} 35`} stroke="var(--bad)" strokeWidth={2.4} />}
              {arm(40, s.mccb)}
              <Line d={`M${x} 60L${x} 104`} live={on} at={at} color={PH[i]} />
              {arm(104, s.mc)}
              <Line d={`M${x} 124L${x} 160`} live={on} at={at} color={PH[i]} />
              <path d={`M${x} 160L${x} 166L${x + 7} 166L${x + 7} 176L${x} 176L${x} 182`} fill="none" stroke={PH[i]} strokeWidth={on ? 3.4 : 1.8} />
              <Line d={i === 1 ? `M${x} 182L${x} 210` : `M${x} 182L${x} 196L${50 + (i - 1) * 16} 214`} live={on} at={at} color={PH[i]} />
              <text x={x} y={13} fontSize="12" textAnchor="middle" fill={PH[i]}>{'abc'[i]}</text>
            </g>
          );
        })}
        <text x={90} y={54} fontSize="12" fill="var(--text)">배선용차단기</text>
        <text x={90} y={118} fontSize="12" fill="var(--text)">접촉기 MC</text>
        <text x={90} y={175} fontSize="12" fill="var(--text)">열동계전기</text>
        <circle cx={50} cy={238} r={28} fill="var(--surface)" stroke="var(--text)" strokeWidth={big > 0 ? 3 : 1.6} />
        <text x={50} y={243} fontSize="14" textAnchor="middle" fill="var(--text)">M</text>
        <circle cx={50 + 20 * Math.sin(a)} cy={238 - 20 * Math.cos(a)} r={4} fill="var(--accent)" />
        <text x={90} y={232} fontSize="12" fill="var(--text)">{`전류 ${big === 0 ? '0' : big.toFixed(big > 10 ? 0 : 1)}배`}</text>
        <text x={90} y={250} fontSize="12" fill="var(--text)">{`속도 ${Math.round(s.speed * 100)} %`}</text>
        {/* 조작회로: 차단기 아래에서 딴 전원 */}
        <path d="M196 20L352 20M196 268L352 268" stroke="var(--text)" strokeWidth={1.8} />
        <text x={352} y={13} fontSize="12" textAnchor="end" fill="var(--muted)">{fed ? '조작회로: 전원 있음' : '조작회로: 전원 없음'}</text>
        <Line d="M240 20L240 42" live={trunk} at={at} />
        <Contact x={240} y={52} kind="b" closed={s.thr} live={trunk} label="열동계전기" />
        <Line d="M240 62L240 88" live={trunk} at={at} />
        <Contact x={240} y={98} kind="b" closed={!s.off} live={trunk} label="정지" button pressed={s.off} />
        <Line d="M240 108L240 138" live={trunk && s.on} at={at} />
        <path d="M240 126L300 126" stroke="var(--muted)" strokeWidth={1.4} />
        <Line d="M240 108L240 126L300 126L300 138" live={trunk} at={at} />
        <Contact x={240} y={148} kind="a" closed={s.on} live={trunk && s.on} label="기동" button pressed={s.on} />
        <Contact x={300} y={148} kind="a" closed={s.mc} live={trunk} label="MC-a" />
        <Line d="M240 158L240 180" live={trunk && s.on} at={at} />
        <Line d="M300 158L300 180L240 180" live={trunk} at={at} />
        <Line d="M240 180L240 204" live={trunk} at={at} />
        <Coil x={240} y={220} live={trunk} label="MC" />
        <Line d="M240 235L240 268" live={trunk} at={at} />
        <text x={270} y={214} fontSize="12" fill="var(--text)">바이메탈의 열</text>
        <rect x={270} y={222} width={80} height={12} fill="none" stroke="var(--text)" strokeWidth={1.2} />
        <rect x={270} y={222} width={80 * heat} height={12} fill="var(--ph-a)" />
        <text x={350} y={250} fontSize="12" textAnchor="end" fill="var(--muted)">끝까지 차면 동작</text>
      </svg>
      <p className="fig-note" aria-live="off" style={{ minHeight: '4.8em' }}>{say(kind, q, s)}</p>
    </>
  );
}

/** 과부하는 열동계전기와 접촉기가, 단락은 차단기가, 정전은 자기유지가 맡는다 */
export default function PanelFigure() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const [kind, setKind] = useState<Trouble>('over');
  return (
    <FigFrame title="전동기 제어반의 동작" host={host}>
      {() => (
        <div className="fig-body">
          <Drawing clock={clock} kind={kind} />
          <TimeBar clock={clock} format={(q) => (q < START ? '기동 전' : q < EVENT ? '운전' : kind === 'none' ? (q < STOP ? '운전' : '정지') : '고장 뒤')} />
          <Seg label="일어난 일" options={CHOICES} value={kind} onChange={setKind} />
          <p className="fig-note">전류는 정격의 배수다. 시간은 크게 줄였고, 단락은 보이게 늘렸다. 조작회로의 전원은 차단기 아래에서 딴다.</p>
        </div>
      )}
    </FigFrame>
  );
}
