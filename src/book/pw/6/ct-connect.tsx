import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Arrow } from '../../../visuals/common/Arrow';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { relayCurrents, SLOPE, size, type C, type Load } from './protect.math';

const WIRING = [{ value: true, label: 'Y쪽은 Δ, Δ쪽은 Y' }, { value: false, label: 'CT를 둘 다 Y' }];
const LOADS: readonly { value: Load; label: string }[] = [{ value: 'load', label: '평상시 부하' }, { value: 'ground', label: 'Y쪽 바깥 지락' }];
const [OX, OY, U] = [120, 56, 130];
const P = ([re, im]: C): C => [OX + U * re, OY - U * im];

/** 변압기의 30° 위상차와 영상전류는 CT 를 변압기 결선과 반대로 이어야 지워진다 */
export default function CtConnect() {
  const [right, setRight] = useState(true);
  const [load, setLoad] = useState<Load>('load');
  const c = relayCurrents(load, right);
  const [a, b] = [P(c.yside), P(c.dside)];
  // 두 전류가 같으면 점선을 아래로 조금 비켜 그린다
  const same = c.id < 1e-9;
  const len = Math.hypot(b[0] - OX, b[1] - OY) || 1;
  const [sx, sy] = same ? [(-(b[1] - OY) / len) * 9, ((b[0] - OX) / len) * 9] : [0, 0];
  const n = (v: number) => v.toFixed(2);
  const trip = c.id > SLOPE * c.ir + 1e-9;
  return (
    <FigFrame title="변압기의 CT 결선">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 172" role="img" aria-label="계전기에 오는 두 전류와 그 차의 벡터">
            <line x1={20} y1={OY} x2={300} y2={OY} stroke="var(--line)" />
            {size(c.yside) > 1e-9 && <Arrow x1={OX} y1={OY} x2={a[0]} y2={a[1]} color="var(--flow)" width={4} head={11} />}
            {size(c.dside) > 1e-9 && <Arrow x1={OX + sx} y1={OY + sy} x2={b[0] + sx} y2={b[1] + sy} color="var(--flow)" width={2} head={9} dashed />}
            {c.id > 1e-9 && size(c.dside) > 1e-9 && <Arrow x1={b[0]} y1={b[1]} x2={a[0]} y2={a[1]} color="var(--warn)" width={2.6} head={9} />}
            <circle cx={OX} cy={OY} r={3.5} fill="var(--text)" />
            <text x={300} y={OY - 6} fontSize="12" textAnchor="end" fill="var(--muted)">{svgSub('기준: Y 권선의 I_A')}</text>
            <text x={14} y={142} fontSize="12" fill="var(--flow)">{`굵은 선: Y쪽 CT ${n(size(c.yside))}`}</text>
            <text x={14} y={162} fontSize="12" fill="var(--flow)">{`점선: Δ쪽 CT ${n(size(c.dside))}`}</text>
            <text x={346} y={152} fontSize="13" textAnchor="end" fill={c.id > 1e-9 ? 'var(--warn-ink)' : 'var(--text)'}>{svgSub(`차전류 I_d = ${n(c.id)}`)}</text>
          </svg>
          <div className="fig-body">
            <Seg label="CT 결선" options={WIRING} value={right} onChange={setRight} />
            <Seg label="상태" options={LOADS} value={load} onChange={setLoad} />
            <p className="fig-note" style={{ minHeight: '6.4em' }}>
              <strong>{trip ? '고장이 아닌데 계전기가 동작한다.' : '계전기는 동작하지 않는다.'}</strong><br />
              {right
                ? load === 'load' ? '두 쪽이 모두 30° 뒤진 전류가 되어 겹친다.' : 'Δ결선 CT 안에서 영상전류가 돌기만 해 계전기에는 오지 않는다. 두 쪽이 모두 0이다.'
                : load === 'load' ? '두 전류의 크기는 같아도 30° 어긋나 차가 남는다.' : htmlSub('영상전류가 Y쪽 CT에만 나타난다. Δ쪽 선로에는 영상전류가 없어 모두 I_d가 된다.')}
            </p>
            <p className="fig-note">a상의 계전기다. 크기는 변류비로 맞춘 뒤 평상시 값을 1로 보았다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
