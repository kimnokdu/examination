import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { fromCyl, fromSph, toAll, type System } from './coords.math';
import type { CoordParams } from './coords.scene';

const scene = () => import('./coords.scene');
const SYSTEMS = [{ value: 'rect', label: '직각좌표' }, { value: 'cyl', label: '원통좌표' }, { value: 'sph', label: '구좌표' }] as const;
/** 좌표계마다 움직이는 좌표 둘. 나머지 하나는 고정한다 */
const START = { rect: [1.25, 1.75], cyl: [2, 60], sph: [45, 60] } as const;
const Z = 1.5;
const R = 2.4;

const num = (v: number) => minus(String(Math.round(v * 100) / 100 || 0));
const deg = (v: number | null) => (v === null ? '정할 수 없다' : `${Math.round(v) % 360}°`);

/** 같은 점 P 를 세 가지 이름으로 부른다. 원통과 구 좌표는 자리를 옮기면 단위벡터의 방향도 따라 돈다 */
export default function Coords() {
  const [system, setSystem] = useState<System>('rect');
  const [[u, v], setPair] = useState<readonly [number, number]>(START.rect);
  const p = useMemo<CoordParams>(() => ({ system, at: system === 'rect' ? [u, v, Z] : system === 'cyl' ? fromCyl(u, v, Z) : fromSph(R, u, v) }), [system, u, v]);
  const a = toAll(p.at);
  const s = system === 'rect'
    ? [{ label: 'x', min: -2, max: 2, step: 0.25, f: num }, { label: 'y', min: -2, max: 2, step: 0.25, f: num }]
    : system === 'cyl'
      ? [{ label: '축에서의 거리 r', min: 0.5, max: 2.25, step: 0.25, f: num }, { label: '돌아간 각 φ', min: 0, max: 345, step: 15, f: (x: number) => `${x}°` }]
      : [{ label: 'z축에서의 각 θ', min: 30, max: 135, step: 15, f: (x: number) => `${x}°` }, { label: '돌아간 각 φ', min: 0, max: 345, step: 15, f: (x: number) => `${x}°` }];
  const rows: [System, string, string][] = [
    ['rect', '직각', `x ${num(a.x)}, y ${num(a.y)}, z ${num(a.z)}`],
    ['cyl', '원통', `r ${num(a.r)}, φ ${deg(a.phi)}, z ${num(a.z)}`],
    ['sph', '구', `R ${num(a.R)}, θ ${deg(a.theta)}, φ ${deg(a.phi)}`],
  ];
  return (
    <FigFrame title="한 점을 부르는 세 가지 이름">
      {(big) => (
        <>
          <Stage scene={scene} params={p} big={big} aspect={0.74} label="x, y, z 축과 점 P, P까지 가는 길, P에서의 세 단위벡터" />
          <div className="fig-body">
            <Seg label="좌표계" options={SYSTEMS} value={system} onChange={(s2) => { setSystem(s2); setPair(START[s2]); }} />
            <Slider label={s[0].label} min={s[0].min} max={s[0].max} step={s[0].step} value={u} onChange={(x) => setPair([x, v])} format={s[0].f} />
            <Slider label={s[1].label} min={s[1].min} max={s[1].max} step={s[1].step} value={v} onChange={(x) => setPair([u, x])} format={s[1].f} />
            <div className="table-wrap">
              <table>
                <tbody>{rows.map(([key, name, text]) => <tr key={key}><th scope="row">{key === system ? <strong>{name}</strong> : name}</th><td>{text}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="fig-note">
              {system === 'rect' ? 'z는 1.5에 두었다. 세 단위벡터는 P가 어디로 가든 같은 쪽을 본다.'
                : system === 'cyl' ? 'z는 1.5에 두었다. φ를 바꾸면 r 방향과 φ 방향이 함께 돌고 z 방향은 그대로다. 비치는 면은 r이 같은 원통이다.'
                : 'R은 2.4에 두었다. φ를 바꾸면 R 방향과 φ 방향이 돌고, θ 방향도 θ가 90°가 아니면 돈다. θ만 바꾸면 φ 방향은 그대로다. 비치는 면은 R이 같은 공이다.'} 단위벡터 화살표는 방향만 보이도록 길이를 모두 같게 그렸다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
