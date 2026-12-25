import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { gauss, type Source } from './gauss-surfaces.math';
import type { SurfaceParams } from './gauss-surfaces.scene';

const scene = () => import('./gauss-surfaces.scene');
const NAMES = [{ value: 'point', label: '점전하' }, { value: 'line', label: '선전하' }, { value: 'sheet', label: '면전하' }] as const;
const VIEWS: Record<Source, View> = { point: { az: 30, el: 18, dist: 10 }, line: { az: 30, el: 18, dist: 10 }, sheet: { az: 30, el: 16, dist: 11.8 } };
const times = (v: number) => `${v.toFixed(2)}배`;
const NOTE: Record<Source, string> = {
  point: '점전하 1 nC을 공으로 감쌌다. 겉면 어디서나 전계가 면에 수직이고 크기가 같다.',
  line: '선전하 1 nC/m를 길이 2 m인 원통으로 감쌌다. 옆면은 전계가 수직으로 뚫고, 두 밑면에서는 전계가 면을 따라 누워 지나가는 것이 없다. 누워 있는 가는 화살표는 방향만 나타낸다.',
  sheet: '면전하 1 nC/m²를 밑면 반지름 0.8 m인 원통이 가로지른다. 위아래 밑면만 뚫리고, 옆면에서는 전계가 면을 따라 누워 있다. 누워 있는 가는 화살표는 방향만 나타낸다.',
};

/** 가우스면을 키우면 넓이가 늘어나는 만큼 전계가 줄어 곱이 그대로다. 점·선·면의 거리 의존이 여기서 갈린다 */
export default function GaussSurfaces() {
  const [source, setSource] = useState<Source>('point');
  const [r, setR] = useState(1);
  const p = useMemo<SurfaceParams>(() => ({ source, r }), [source, r]);
  const [now, one] = [gauss(source, r), gauss(source, 1)];
  return (
    <FigFrame title="점·선·면 전하를 감싼 가우스면">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEWS[source]} big={big} aspect={0.9} label="점전하는 공, 선전하와 면전하는 원통으로 감싸고 면을 뚫는 전계를 화살표로 보인 3D 그림" />
          <div className="fig-body">
            <Seg label="전하의 모양" options={NAMES} value={source} onChange={(v) => setSource(v)} />
            <Slider label="거리 r" min={0.5} max={2} step={0.05} value={r} onChange={setR} format={(v) => `${v.toFixed(2)} m`} />
            <div className="table-wrap">
              <table>
                <thead><tr><th scope="col">r = {r.toFixed(2)} m</th><th scope="col">값</th><th scope="col">1 m일 때의</th></tr></thead>
                <tbody>
                  <tr><th scope="row">뚫리는 넓이</th><td>{now.area.toFixed(1)} m²</td><td>{times(now.area / one.area)}</td></tr>
                  <tr><th scope="row">전계 E</th><td>{now.E.toFixed(1)} V/m</td><td>{times(now.E / one.E)}</td></tr>
                  <tr><th scope="row">곱 E × 넓이</th><td>{now.flux.toFixed(0)} V·m</td><td>{times(now.flux / one.flux)}</td></tr>
                </tbody>
              </table>
            </div>
            <p className="fig-note">{NOTE[source]}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
