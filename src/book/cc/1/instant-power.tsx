import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Waves } from '../../../motion/Waves';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { DEG } from './complex.math';
import { instantPower } from './ac-power.math';

const [V, I] = [100, 10];
const whole = (x: number) => minus(String(Math.round(x) || 0));

/** 전력은 전압의 두 배 빠르기로 출렁이고, 그 평균이 유효전력이다. 위상차가 클수록 0 아래로 되돌려 주는 부분이 커진다 */
export default function InstantPower() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [theta, setTheta] = useState(60);
  const [split, setSplit] = useState(false);
  const top = useMemo(() => [
    { label: 'v', color: 'var(--text)', f: (wt: number) => Math.sin(wt) },
    { label: 'i', color: 'var(--flow)', f: (wt: number) => 0.6 * Math.sin(wt - theta * DEG) },
  ], [theta]);
  const P = V * I * Math.cos(theta * DEG);
  const Q = V * I * Math.sin(theta * DEG);
  const bottom = useMemo(() => {
    const p = (wt: number) => instantPower(V, I, theta, wt);
    const mean = { label: 'P(평균)', color: 'var(--ph-a)', dash: true, f: () => V * I * Math.cos(theta * DEG) };
    return split
      ? [
        { label: 'p', color: 'var(--ph-c)', f: (wt: number) => p(wt).total },
        { label: '유효분', color: 'var(--ph-a)', fill: true, f: (wt: number) => p(wt).active },
        { label: '무효분', color: 'var(--ph-b)', fill: true, f: (wt: number) => p(wt).reactive },
        { ...mean, label: 'P(평균)' },
      ]
      : [{ label: 'p', color: 'var(--ph-c)', fill: true, f: (wt: number) => p(wt).total }, mean];
  }, [theta, split]);
  return (
    <FigFrame title="순간의 전력" host={host}>
      {() => (
        <>
          {/* 범례의 첫 표시가 왼쪽 끝에 붙지 않게 안쪽으로 들인다 */}
          <div className="cc-power-waves">
            <style>{'.cc-power-waves .legend-row { padding: 0 14px; }'}</style>
            <Waves clock={clock} waves={top} height={92} label="전압과 전류의 한 주기 파형" />
            <Waves clock={clock} waves={bottom} range={[-2100, 2100]} height={150} label="전력의 한 주기 파형" />
          </div>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="ωt" />
            <Seg label="전력 파형" options={[{ value: false, label: '전력 p 그대로' }, { value: true, label: '둘로 나누어' }]} value={split} onChange={setSplit} />
            <Slider label="위상차 θ" min={-90} max={90} step={15} value={theta} onChange={setTheta} format={(a) => `${minus(String(a))}°`} />
            <p className="fig-note">
              <strong>{`P = ${whole(P)} W, Q = ${whole(Q)} var, S = ${V * I} VA`}</strong><br />
              {theta === 0 ? '동상이다(저항 부하).' : theta > 0 ? `전류가 전압보다 ${theta}° 뒤진다(유도성).` : `전류가 전압보다 ${-theta}° 앞선다(용량성).`}<br />
              i는 부하로 들어가는 쪽이 +이고, p가 +면 부하가 받는다. V = 100 V, I = 10 A(실효값). v와 i는 높이의 눈금이 다르고, 아래 그래프의 위아래 끝은 ±2,100 W다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
