import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { pwm, triangle } from './convert.math';

const TAU = Math.PI * 2;

/** 삼각파와 견주는 사인파를 키우면 펄스의 폭이 바뀌어 출력의 기본파가 그만큼 커진다는 것을 알게 된다 */
export default function PwmWave() {
  const [ma, setMa] = useState(0.8);
  const [mf, setMf] = useState<'9' | '15' | '21'>('9');
  const n = Number(mf);
  const top = makeScale({ x0: 34, x1: 346, y0: 6, y1: 90 }, [0, TAU], [-1.08, 1.08]);
  const bot = makeScale({ x0: 34, x1: 346, y0: 104, y1: 188 }, [0, TAU], [-1.15, 1.15]);
  return (
    <FigFrame title="PWM: 펄스의 폭 만들기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 208" role="img" aria-label="지령 사인파와 삼각파, 그것을 견주어 만든 출력 펄스와 기본파">
            {[top, bot].map((s, i) => <line key={i} x1={34} y1={s.y(0)} x2={346} y2={s.y(0)} stroke="var(--line)" strokeWidth={1.4} />)}
            <path d={top.path((w) => triangle((w / TAU) * n), 0, TAU, 1440)} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
            <path d={top.path((w) => ma * Math.sin(w), 0, TAU, 180)} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
            <path d={bot.path((w) => pwm(ma, n, w), 0, TAU, 2880)} fill="none" stroke="var(--ph-c)" strokeWidth={1.6} />
            <path d={bot.path((w) => ma * Math.sin(w), 0, TAU, 180)} fill="none" stroke="var(--text)" strokeWidth={2.2} strokeDasharray="7 4" />
            {[1, -1].map((v) => <text key={v} x={29} y={bot.y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{v > 0 ? 'V' : '−V'}</text>)}
            {[0, 180, 360].map((d) => <text key={d} x={bot.x((d * Math.PI) / 180)} y={204} fontSize="11" textAnchor={d === 0 ? 'start' : d === 360 ? 'end' : 'middle'} fill="var(--muted)">{`${d}°`}</text>)}
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--accent)' }} />지령 사인파</span>
            <span><i style={{ background: 'var(--muted)' }} />삼각파</span>
            <span><i style={{ background: 'var(--ph-c)' }} />출력</span>
            <span><i className="dash" style={{ background: 'var(--text)' }} />출력의 기본파</span>
          </p>
          <p className="fig-note" aria-live="polite">{htmlSub(`변조율 m_a = ${ma.toFixed(1)}: 기본파의 최댓값은 약 ${ma.toFixed(1)}V 다.`)}</p>
          <Slider label="변조율 m_a" min={0.2} max={1} step={0.1} value={ma} onChange={setMa} format={(v) => v.toFixed(1)} />
          <Seg label="한 주기의 삼각파 수" options={(['9', '15', '21'] as const).map((v) => ({ value: v, label: `${v}개` }))} value={mf} onChange={setMf} />
          <p className="fig-note">사인파가 삼각파보다 크면 +V, 작으면 −V를 낸다.</p>
        </div>
      )}
    </FigFrame>
  );
}
