import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { guy, loads, shown, type Dir, type Kind } from './support.math';

const scene = () => import('./wind-pole.scene');
const KINDS = [{ value: 'A', label: '갑종' }, { value: 'B', label: '을종' }, { value: 'C', label: '병종' }] as const;
const DIRS = [{ value: 'across', label: '전선로에 직각' }, { value: 'along', label: '전선로 방향' }] as const;

/** 바람이 어디에 얼마나 미는지는 하중의 종별과 바람의 방향이 정하고, 지지선의 힘은 벌린 거리에 따라 달라진다 */
export default function WindPole() {
  const [kind, setKind] = useState<Kind>('A');
  const [dir, setDir] = useState<Dir>('across');
  const [dist, setDist] = useState(5);
  const params = useMemo(() => ({ kind, dir, dist }), [kind, dir, dist]);
  const l = loads(kind, dir);
  const g = guy(l.moment, dist);
  return (
    <FigFrame title="전주에 걸리는 바람과 지지선">
      {(big) => (
        <>
          <Stage scene={scene} params={params} big={big} aspect={0.82} label="전주, 완금, 애자, 전선에 바람이 미는 힘과 바람이 불어오는 쪽의 지지선, 땅에 묻힌 깊이를 보이는 3D 그림" />
          <div className="fig-body">
            <Seg label="풍압하중의 종별" options={KINDS} value={kind} onChange={setKind} />
            <Seg label="바람의 방향" options={DIRS} value={dir} onChange={setDir} />
            <Slider label="지지선 밑동까지" min={3} max={7} step={0.5} value={dist} onChange={setDist} format={(v) => `${v} m`} />
            <p className="legend-row">
              <span>바람의 합 <output>{shown(l).total} N</output></span>
              <span>지지선의 힘 <output>{(g.tension / 1000).toFixed(2)} kN</output></span>
              <span>끊어지는 힘 <output>{(g.breaking / 1000).toFixed(1)} kN 이상</output></span>
            </p>
            <p className="fig-note">
              전장 12 m 전주, 전선 3가닥(지름 14 mm), 지지물 간 거리 50 m로 잡은 보기다. 지지선이 바람을 모두 맡는다고 놓고 셈했다.
              '바람'의 두 화살표는 방향만 보이고, 나머지 화살표는 길이가 힘의 크기다. 굵기와 전선 길이는 실제와 다르다.
              끊어지는 힘은 허용 인장하중의 최저 4.31 kN에 2.5를 곱한 10.8 kN 아래로는 내려가지 않는다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
