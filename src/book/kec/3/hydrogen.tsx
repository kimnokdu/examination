import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { hydrogen, PURITY, purity, type Site } from './station.math';

const OPTS = [{ value: 'gen', label: '수소냉각식 발전기' }, { value: 'sub', label: '상주 없는 변전소의 조상기' }] as const;
const NOTE: Record<Site, string> = {
  gen: 'KEC 351.10. 순도 85\u00a0% 이하에서 경보한다. 수소냉각식 무효 전력 보상 장치(조상기)도 같다.',
  sub: 'KEC 351.9. 상주 감시를 하지 않는 변전소는 90\u00a0% 이하에서 경보 장치가 알리고, 85\u00a0% 이하에서 조상기를 전로에서 자동 차단한다.',
};
const Y = (p: number) => 20 + ((PURITY.from - p) / (PURITY.from - PURITY.to)) * 190;

function Picture({ site, q }: { site: Site; q: number }) {
  const p = purity(q);
  const { alarm, trip } = hydrogen(site, p);
  const lines = site === 'gen' ? [{ v: 85, text: '85 % 경보' }] : [{ v: 90, text: '90 % 경보' }, { v: 85, text: '85 % 차단' }];
  return (
    <svg className="viz-svg" viewBox="0 0 360 236" role="img" aria-label={`수소 순도 ${p.toFixed(1)} %, ${alarm ? '경보' : '경보 없음'}, ${trip ? '전로에서 차단' : '전로에 연결'}`}>
      <rect x={46} y={Y(PURITY.from)} width={40} height={190} fill="none" stroke="var(--line)" />
      <rect x={48} y={Y(p)} width={36} height={Y(PURITY.to) - Y(p)} fill="var(--accent)" fillOpacity={0.35} />
      {lines.map((l) => (
        <g key={l.v}>
          <line x1={40} y1={Y(l.v)} x2={96} y2={Y(l.v)} stroke="var(--bad)" strokeDasharray="5 3" />
          <text x={100} y={Y(l.v) + 4} fontSize="12" fill="var(--bad)">{l.text}</text>
        </g>
      ))}
      <text x={40} y={Y(PURITY.from) + 4} fontSize="12" textAnchor="end" fill="var(--muted)">{PURITY.from}</text>
      <text x={40} y={Y(PURITY.to) + 4} fontSize="12" textAnchor="end" fill="var(--muted)">{PURITY.to}</text>
      <text x={66} y={230} fontSize="12" textAnchor="middle" fill="var(--text)">{`순도 ${p.toFixed(1)} %`}</text>
      {/* 경보등과 전로의 차단기 */}
      <circle cx={270} cy={46} r={20} fill={alarm ? 'var(--bad)' : 'none'} stroke={alarm ? 'var(--bad)' : 'var(--muted)'} strokeWidth={2} />
      <text x={270} y={86} fontSize="12" textAnchor="middle" fill="var(--text)">{alarm ? '경보 울림' : '경보 없음'}</text>
      <circle cx={196} cy={160} r={24} fill="none" stroke="var(--text)" strokeWidth={2} />
      <text x={196} y={165} fontSize="13" textAnchor="middle" fill="var(--text)">H₂</text>
      <path d="M220 160 H250 M296 160 H344" stroke="var(--text)" strokeWidth={2} fill="none" />
      <line x1={250} y1={160} x2={trip ? 288 : 296} y2={trip ? 130 : 160} stroke={trip ? 'var(--bad)' : 'var(--text)'} strokeWidth={3} />
      <circle cx={250} cy={160} r={3.5} fill="var(--text)" />
      <circle cx={296} cy={160} r={3.5} fill="var(--text)" />
      <text x={196} y={204} fontSize="12" textAnchor="middle" fill="var(--text)">{site === 'gen' ? '발전기' : '조상기'}</text>
      <text x={344} y={180} fontSize="12" textAnchor="end" fill="var(--muted)">전로</text>
      <text x={273} y={204} fontSize="12" textAnchor="middle" fill={trip ? 'var(--bad)' : 'var(--muted)'}>{trip ? '자동 차단' : '연결'}</text>
    </svg>
  );
}

function Body({ site, setSite, clock }: { site: Site; setSite: (s: Site) => void; clock: ReturnType<typeof useClock> }) {
  const q = useTime(clock) / clock.period;
  return (
    <>
      <Picture site={site} q={q} />
      <div className="fig-body">
        <TimeBar clock={clock} format={(f) => `${purity(f).toFixed(1)} %`} label="순도" />
        <Seg label="설비" options={OPTS} value={site} onChange={setSite} />
        <p className="fig-note" style={{ minHeight: '5em' }}>{NOTE[site]} 순도가 떨어지는 빠르기는 그림의 값이다. 눈금은 {PURITY.to}~{PURITY.from} %만 그렸다.</p>
      </div>
    </>
  );
}

/** 같은 85 %라도 설비에 따라 경보만 하기도 하고 전로에서 끊기도 한다. "이하"라서 그 값에서 이미 동작한다 */
export default function Hydrogen() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  const [site, setSite] = useState<Site>('gen');
  return (
    <FigFrame title="수소의 순도가 떨어지면" host={host}>
      {() => <Body site={site} setSite={setSite} clock={clock} />}
    </FigFrame>
  );
}
