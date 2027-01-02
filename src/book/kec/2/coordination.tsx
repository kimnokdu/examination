import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { coordinate, DEVICES, type Device } from './overcurrent.math';

const KINDS = [{ value: 'industrial', label: '산업용' }, { value: 'home', label: '주택용' }, { value: 'fuse', label: 'gG 퓨즈' }] as const;
const RATINGS = [20, 25, 32, 40].map((v) => ({ value: v, label: `${v} A` }));

/** 눈금 0~90 A 의 가로 자리 */
const x = (a: number) => 72 + (a / 90) * 232;
const num = (v: number) => String(Number(v.toFixed(2)));

/** 설계전류, 정격전류, 허용전류, I2, 1.45 I_Z 를 한 눈금에 놓아 두 조건이 언제 깨지는지 보인다 */
export default function Coordination() {
  const [device, setDevice] = useState<Device>('home');
  const [inom, setInom] = useState(32);
  const [ib, setIb] = useState(25);
  const [iz, setIz] = useState(34);
  const r = coordinate(ib, inom, iz, device);
  const rows = [
    { y: 22, name: '설계 I_B', value: ib, color: 'var(--flow)', ok: r.load },
    { y: 52, name: '정격 I_n', value: inom, color: 'var(--accent)', ok: r.load && r.wire },
    { y: 82, name: '허용 I_Z', value: iz, color: 'var(--m-copper)', ok: r.wire },
    { y: 128, name: '동작 I_2', value: r.i2, color: 'var(--accent)', ok: r.over },
    { y: 158, name: '1.45 I_Z', value: r.limit, color: 'var(--m-copper)', ok: r.over },
  ];
  const mark = (ok: boolean) => (ok ? '맞음' : '어긋남');
  return (
    <FigFrame title="도체와 차단기의 협조">
      {() => (
        <div className="fig-body">
          <Seg label="보호장치" options={KINDS} value={device} onChange={setDevice} />
          <Seg label="정격전류" options={RATINGS} value={inom} onChange={setInom} />
          <svg className="viz-svg" viewBox="0 0 360 204" role="img" aria-label="설계전류, 정격전류, 허용전류, 동작전류, 허용전류의 1.45배를 견준 막대">
            {[0, 30, 60, 90].map((a) => (
              <g key={a}>
                <path d={`M${x(a)} 10V174`} stroke="var(--line)" strokeWidth={1} />
                <text x={x(a)} y={188} fontSize="12" textAnchor="middle" fill="var(--muted)">{a}</text>
              </g>
            ))}
            <text x={354} y={201} fontSize="12" textAnchor="end" fill="var(--muted)">전류 [A]</text>
            <path d="M8 105H354" stroke="var(--line)" strokeWidth={1} />
            {rows.map((row) => (
              <g key={row.name}>
                <text x={6} y={row.y + 4} fontSize="12" fill="var(--text)">{svgSub(row.name)}</text>
                <rect x={x(0)} y={row.y - 7} width={x(row.value) - x(0)} height={14} fill={row.color} opacity={0.85} />
                <text x={354} y={row.y + 4} fontSize="12" textAnchor="end" fill={row.ok ? 'var(--text)' : 'var(--bad)'}>{num(row.value)}</text>
              </g>
            ))}
          </svg>
          <p className="fig-note" style={{ minHeight: '5.4em' }}>
            I<sub>B</sub> ≤ I<sub>n</sub>: <b style={{ color: r.load ? 'var(--ok)' : 'var(--bad)' }}>{mark(r.load)}</b>, I<sub>n</sub> ≤ I<sub>Z</sub>: <b style={{ color: r.wire ? 'var(--ok)' : 'var(--bad)' }}>{mark(r.wire)}</b><br />
            I<sub>2</sub> = {DEVICES[device].factor} × {inom} = {num(r.i2)} A<br />
            I<sub>2</sub> ≤ 1.45 I<sub>Z</sub>: <b style={{ color: r.over ? 'var(--ok)' : 'var(--bad)' }}>{mark(r.over)}</b>
          </p>
          <Slider label="설계전류 I_B" min={10} max={40} step={1} value={ib} onChange={setIb} format={(v) => `${v} A`} />
          <Slider label="허용전류 I_Z" min={20} max={60} step={1} value={iz} onChange={setIz} format={(v) => `${v} A`} />
        </div>
      )}
    </FigFrame>
  );
}
