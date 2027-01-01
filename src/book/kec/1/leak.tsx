import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Ground } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { leakCurrent, leakLimit, minResistance } from './insulation.math';

const VOLTS = [220, 380] as const;
const num = (v: number, d = 1) => Number(v.toFixed(d)).toLocaleString('en-US');

/** 누설전류의 한도는 흘릴 수 있는 전류가 클수록 커지고, 그만큼 절연저항은 작아도 된다는 것을 알게 된다 */
export default function Leak() {
  const [volts, setVolts] = useState<(typeof VOLTS)[number]>(220);
  const [amps, setAmps] = useState(100);
  const [kohm, setKohm] = useState(10);
  const limit = leakLimit(amps) * 1000;
  const leak = leakCurrent(volts, kohm * 1000) * 1000;
  const ok = leak <= limit + 1e-9;
  // 막대의 눈금: 0~200 mA
  const w = (ma: number) => Math.min(1, ma / 200) * 236;
  const over = leak > 200;
  return (
    <FigFrame title="저압 전선로의 누설전류 한도">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 206" role="img" aria-label="전선에서 절연물을 거쳐 대지로 새는 전류와 한도">
            <line x1={20} y1={34} x2={340} y2={34} stroke="var(--m-copper)" strokeWidth={5} />
            <text x={20} y={20} fontSize="12">{`저압 전선(사용전압 ${volts} V)`}</text>
            <text x={340} y={20} fontSize="12" textAnchor="end">{`최대공급전류 ${amps} A`}</text>
            <path d="M150 34 V54 M150 80 V94" fill="none" stroke="var(--text)" strokeWidth={1.8} />
            <rect x={142} y={54} width={16} height={26} fill="none" stroke="var(--text)" strokeWidth={1.8} />
            <Ground x={150} y={94} />
            <text x={166} y={71} fontSize="12">{`절연저항 ${num(kohm)} kΩ`}</text>
            <path d="M128 46 V86 M123 78 L128 86 L133 78" fill="none" stroke="var(--flow)" strokeWidth={2.4} />
            <text x={118} y={70} fontSize="12" textAnchor="end" fill="var(--flow)">누설전류</text>

            <text x={8} y={139} fontSize="12">누설</text>
            <rect x={52} y={126} width={w(leak)} height={18} rx={2} fill={ok ? 'var(--flow)' : 'var(--bad)'} />
            <text x={Math.min(52 + w(leak) + 6, 290)} y={over ? 122 : 140} fontSize="12" fontWeight={700} fill={ok ? 'var(--flow)' : 'var(--bad)'}>{`${num(leak)} mA`}</text>
            <text x={8} y={169} fontSize="12">한도</text>
            <rect x={52} y={156} width={w(limit)} height={18} rx={2} fill="var(--muted)" />
            <text x={52 + w(limit) + 6} y={170} fontSize="12" fill="var(--muted)">{`${num(limit)} mA`}</text>
            <text x={52} y={198} fontSize="11" fill="var(--muted)">막대 눈금 0 ~ 200 mA</text>
          </svg>
          <p className="fig-note">
            <strong>{ok ? '한도를 넘지 않는다.' : '한도를 넘는다.'}</strong> {`이 선의 절연저항은 ${num(minResistance(volts, amps) / 1000, 2)} kΩ 이상이어야 한다.`}
          </p>
          <Seg label="사용전압" options={VOLTS.map((v) => ({ value: v, label: `${v} V` }))} value={volts} onChange={setVolts} />
          <Slider label="최대공급전류" min={20} max={400} step={10} value={amps} onChange={setAmps} format={(v) => `${v} A`} />
          <Slider label="절연저항" min={1} max={40} step={0.5} value={kohm} onChange={setKohm} format={(v) => `${num(v)} kΩ`} />
        </div>
      )}
    </FigFrame>
  );
}
