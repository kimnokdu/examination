import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { BATH, POOL, poolGuard, type BathGuard } from './appliance.math';

const CASES = [{ value: 'pool', label: '수중조명등' }, { value: 'bath', label: '욕실 콘센트' }] as const;
const GUARDS = [{ value: 'rcd', label: '누전차단기' }, { value: 'transformer', label: '절연변압기' }, { value: 'outlet', label: '차단기 붙은 콘센트' }] as const;

function Box({ x, y, w, h = 34, text, hot }: { x: number; y: number; w: number; h?: number; text: string; hot?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={5} fill="var(--bg)" stroke={hot ? 'var(--accent)' : 'var(--muted)'} strokeWidth={hot ? 2.5 : 1.2} />
      <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize="12" fontWeight={hot ? 700 : 400} fill="var(--text)">{text}</text>
    </g>
  );
}
/** 권선 두 개와, 필요하면 그 사이의 혼촉방지판 */
function Transformer({ shield }: { shield: boolean }) {
  const coil = (x: number, sweep: number) => `M${x} 72 ${Array.from({ length: 4 }, () => `a8 8 0 0 ${sweep} 0 16`).join(' ')}`;
  return (
    <g fill="none" strokeWidth={2}>
      <path d={coil(104, 1)} stroke="var(--text)" />
      <path d={coil(148, 0)} stroke="var(--text)" />
      {shield && <>
        <path d="M126 66 V146" stroke="var(--wire-green)" strokeWidth={3} />
        <path d="M126 146 V170 M114 170 H138 M118 175 H134 M122 180 H130" stroke="var(--wire-green)" />
        <path d="M126 146 V170" stroke="var(--wire-yellow)" strokeDasharray="5 5" />
      </>}
    </g>
  );
}

/** 2차 전압이나 설비를 바꾸면 전원과 부하 사이에 두어야 하는 것이 바뀐다 */
export default function PoolGuard() {
  const [which, setWhich] = useState<'pool' | 'bath'>('pool');
  const [v2, setV2] = useState(24);
  const [guard, setGuard] = useState<BathGuard>('rcd');
  const pool = which === 'pool';
  const need = poolGuard(v2);
  const transformer = pool || guard === 'transformer';
  const note = pool
    ? need === 'shield'
      ? `2차 ${v2} V는 ${POOL.split} V 이하다. 1·2차 권선 사이에 금속제 혼촉방지판을 넣고 접지한다.`
      : `2차 ${v2} V는 ${POOL.split} V를 넘는다. 지락 때 자동으로 끊는 누전차단기(${POOL.mA} mA 이하)를 둔다.`
    : guard === 'rcd'
      ? `감도전류 ${BATH.mA} mA 이하, ${BATH.sec}초 이하의 전류동작형 누전차단기로 지킨다. 콘센트는 접지극이 있는 것을 쓴다.`
      : guard === 'outlet'
        ? `누전차단기(${BATH.mA} mA 이하, ${BATH.sec}초 이하)가 붙어 있는 콘센트를 쓴다. 콘센트는 접지극이 있는 것을 접지한다.`
        : `정격용량 ${BATH.kVA} kVA 이하의 절연변압기로 전원과 끊는다. 콘센트는 그 전로에 접속한다.`;
  return (
    <FigFrame title="물 가까이의 전로: 무엇이 지키는가">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 196" role="img" aria-label={note}>
            <text x={10} y={30} fontSize="12" fill="var(--text)">{pool ? `1차 ${POOL.primary} V 이하` : '전원 220 V'}</text>
            {pool && <text x={200} y={30} fontSize="12" fill="var(--accent)" fontWeight={700}>{`2차 ${v2} V (${POOL.secondary} V 이하)`}</text>}
            <path d="M12 72 H104 M12 136 H104" stroke="var(--flow)" strokeWidth={2} fill="none" />
            {transformer
              ? <><Transformer shield={pool && need === 'shield'} /><path d="M148 72 H250 M148 136 H250" stroke="var(--flow)" strokeWidth={2} fill="none" /></>
              : <path d="M104 72 H250 M104 136 H250" stroke="var(--flow)" strokeWidth={2} fill="none" />}
            {pool && need === 'rcd' && <Box x={166} y={60} w={74} h={88} text="누전차단기" hot />}
            {!pool && guard === 'rcd' && <Box x={140} y={60} w={80} h={88} text="누전차단기" hot />}
            <Box x={250} y={87} w={100} text={pool ? '수중조명등' : guard === 'outlet' ? '차단기 붙음' : '접지극 콘센트'} hot={!pool && guard === 'outlet'} />
            <path d="M250 72 H300 V87 M250 136 H300 V121" stroke="var(--flow)" strokeWidth={2} fill="none" />
            <text x={126} y={56} textAnchor="middle" fontSize="12" fill="var(--text)">{transformer ? '절연변압기' : ''}</text>
            {pool && need === 'shield' && <text x={146} y={180} fontSize="12" fill="var(--text)">혼촉방지판 접지</text>}
          </svg>
          <div className="fig-body">
            <Seg label="설비" options={CASES} value={which} onChange={setWhich} />
            {pool
              ? <Slider label="2차 전압" min={6} max={POOL.secondary} step={2} value={v2} onChange={setV2} format={(v) => `${v} V`} />
              : <Seg label="보호 방법" options={GUARDS} value={guard} onChange={setGuard} />}
            <p className="fig-note" style={{ minHeight: '3.4em' }}>{note}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
