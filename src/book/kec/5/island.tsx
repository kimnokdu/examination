import { useMemo, useRef, useState } from 'react';
import { useGuided, Guide } from '../../Guide';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { island, LOAD_KW, type Stage } from './link.math';

const STEPS: { title: string; text: string; p: { stage: Stage } }[] = [
  { title: '계통과 함께 운전', text: '계통과 분산형전원이 함께 부하를 먹인다. 두 전류의 길이 부하에서 만난다.', p: { stage: 'normal' } },
  { title: '계통이 끊긴다', text: '차단기가 열려도 분산형전원은 계속 전기를 보낸다. 계통 전원 없이 이 구간만 살아 있는 **단독운전**이다.', p: { stage: 'island' } },
  { title: '알아채고 떨어진다', text: '보호장치가 단독운전을 알아채 분산형전원을 계통에서 떼어 낸다(KEC 503.2.4의 1). 선로의 전압이 사라진다.', p: { stage: 'split' } },
  { title: '계통이 다시 이어진다', text: '계통이 재연결되기 전에 분리되어 있어야 한다. 전압과 주파수가 정상 범위에 들어올 때까지 떨어진 채 기다린다(503.2.4의 2).', p: { stage: 'reclose' } },
  { title: '다시 연계', text: '정상 범위로 돌아온 것을 확인한 뒤 다시 잇는다.', p: { stage: 'back' } },
];
const OUTPUTS = [{ value: 30, label: '분산 30 kW' }, { value: 40, label: '분산 40 kW' }];

const Y = 70;
const [GX, CB, LX, SW, DX] = [34, 122, 212, 268, 322];

/** 열리거나 닫힌 차단기. (x, y) 가 가운데 */
function Breaker({ x, open }: { x: number; open: boolean }) {
  return (
    <g fill="none" stroke="var(--text)" strokeWidth={2}>
      <circle cx={x - 13} cy={Y} r={3} />
      <circle cx={x + 13} cy={Y} r={3} />
      <path d={open ? `M${x - 11} ${Y - 2}L${x + 8} ${Y - 18}` : `M${x - 10} ${Y}H${x + 10}`} />
    </g>
  );
}

function Drawing({ clock, stage, der }: { clock: Clock; stage: Stage; der: number }) {
  const t = useTime(clock);
  const r = island(stage, der);
  const live = r.volt > 0;
  const danger = stage === 'island';
  const wire = (d: string, on: boolean) => <path d={d} fill="none" stroke={on ? (danger ? 'var(--bad)' : 'var(--text)') : 'var(--muted)'} strokeWidth={on ? 3 : 2} />;
  return (
    <svg className="viz-svg" viewBox="0 0 360 206" role="img" aria-label={`계통 ${r.grid} kW, 분산형전원 ${r.der} kW, 부하 ${r.load} kW, 선로 전압 ${r.volt}%`}>
      {wire(`M${GX + 18} ${Y}H${CB - 13}`, r.gridOn)}
      {wire(`M${CB + 13} ${Y}H${SW - 13}M${LX} ${Y}V118`, live)}
      {wire(`M${SW + 13} ${Y}H${DX - 20}`, r.derOn)}
      <circle cx={GX} cy={Y} r={18} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} />
      <text x={GX} y={Y + 5} fontSize="14" textAnchor="middle" fill="var(--text)">~</text>
      <text x={GX} y={Y + 36} fontSize="12" textAnchor="middle" fill="var(--text)">계통 전원</text>
      <text x={GX} y={Y + 52} fontSize="13" fontWeight={700} textAnchor="middle" fill="var(--text)">{`${r.grid} kW`}</text>
      <Breaker x={CB} open={!r.gridOn} />
      <text x={CB} y={Y + 24} fontSize="12" textAnchor="middle" fill="var(--text)">{r.gridOn ? '닫힘' : '열림'}</text>
      <Breaker x={SW} open={!r.derOn} />
      <text x={SW} y={Y + 24} fontSize="12" textAnchor="middle" fill="var(--text)">{r.derOn ? '연결' : '분리'}</text>
      <text x={SW} y={Y - 28} fontSize="12" textAnchor="middle" fill="var(--accent)">보호장치</text>
      <rect x={DX - 20} y={Y - 20} width={40} height={40} rx={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} />
      <path d={`M${DX - 13} ${Y + 9}L${DX - 6} ${Y - 9}H${DX + 13}L${DX + 6} ${Y + 9}ZM${DX - 2} ${Y - 9}L${DX - 9} ${Y + 9}M${DX - 9} ${Y}H${DX + 10}`} fill="none" stroke="var(--text)" strokeWidth={1.4} />
      <text x={DX} y={Y + 36} fontSize="12" textAnchor="middle" fill="var(--text)">분산형전원</text>
      <text x={DX} y={Y + 52} fontSize="13" fontWeight={700} textAnchor="middle" fill="var(--text)">{`${r.der} kW`}</text>
      <rect x={LX - 30} y={118} width={60} height={30} rx={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} />
      <text x={LX} y={138} fontSize="13" textAnchor="middle" fill="var(--text)">부하</text>
      <text x={LX} y={164} fontSize="13" fontWeight={700} textAnchor="middle" fill="var(--text)">{`${r.load} kW`}</text>
      <text x={166} y={22} fontSize="13" fontWeight={700} textAnchor="middle" fill={danger ? 'var(--bad)' : 'var(--text)'}>{`배전선 전압 ${r.volt}%`}</text>
      {danger && <text x={166} y={40} fontSize="12" textAnchor="middle" fill="var(--bad)">끊은 줄 알고 만지면 감전</text>}
      <text x={180} y={198} fontSize="12" textAnchor="middle" fill="var(--muted)">{`부하는 전압 100%에서 ${LOAD_KW} kW`}</text>
      {r.grid > 0 && <Flow d={`M${GX + 18} ${Y}H${LX}V118`} at={t * 36} gap={18} r={3} />}
      {r.der > 0 && <Flow d={`M${DX - 20} ${Y}H${LX}V118`} at={t * 36} gap={18} r={3} />}
    </svg>
  );
}

/** 계통이 끊겨도 분산형전원이 계속 보내면 그 구간이 살아 있고, 보호장치가 떼어 내야 선로가 죽는다 */
export default function Island() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  // 출력은 장면을 넘겨도 그대로 두어 40 kW 의 단독운전까지 이어 본다
  const [der, setDer] = useState(30);
  const steps = useMemo(() => (der < LOAD_KW ? STEPS : STEPS.map((s) => (s.p.stage === 'normal' ? { ...s, text: '분산형전원의 출력이 부하와 같아 계통에서 들어오는 전력은 0이다. 두 설비는 이어져 있다.' } : s))), [der]);
  const { p, guide } = useGuided(steps);
  const idle = p.stage === 'split' || p.stage === 'reclose';
  return (
    <FigFrame title="단독운전을 알아채고 떨어지기" host={host}>
      {() => (
        <div className="fig-body">
          <Drawing clock={clock} stage={p.stage} der={der} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} label="흐름" />
          <Guide {...guide} />
          <div style={{ opacity: idle ? 0.45 : 1 }}><Seg label="분산형전원의 출력" options={OUTPUTS} value={der} onChange={setDer} /></div>
          <p className="fig-note">점은 전력이 가는 방향이다. 점의 간격과 빠르기는 크기와 상관없다. 부하는 저항으로 단순하게 보았고, 알아채는 데 걸리는 시간은 그리지 않았다. 분리되어 있는 3, 4장면에서는 출력을 골라도 그림이 같다.</p>
        </div>
      )}
    </FigFrame>
  );
}
