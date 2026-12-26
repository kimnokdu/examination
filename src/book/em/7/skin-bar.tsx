import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import type { SkinBarParams } from './skin-bar.scene';
import { roundResistance, roundShare, skinDepth } from './skin.math';

const scene = () => import('./skin-bar.scene');
const VIEW: View = { az: 38, el: 20, dist: 8.6 };
const FREQS = [0, 60, 200, 500, 1000, 2000, 5000, 10000];
const name = (f: number) => (f === 0 ? '직류' : f < 1000 ? `${f} Hz` : `${f / 1000} kHz`);

/** 주파수가 높거나 도선이 굵으면 가운데 전류가 사라지고 저항이 커진다 */
export default function SkinBar() {
  const [at, setAt] = useState(4);
  const [radius, setRadius] = useState<5 | 10 | 20>(10);
  const f = FREQS[at];
  const delta = f ? skinDepth(f, 'copper') * 1000 : Infinity;
  const q = f ? radius / delta : 0;
  const p = useMemo<SkinBarParams>(() => ({ q }), [q]);
  const middle = roundShare(0, q) * 100;
  return (
    <FigFrame title="둥근 구리 도선 속의 전류 분포">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEW} big={big} aspect={0.8} label="둥근 도선의 자른 면에서 자리마다 전류밀도를 화살표 길이와 색으로 나타낸 그림" />
          <div className="fig-body">
            <Slider label="주파수" min={0} max={FREQS.length - 1} step={1} value={at} onChange={setAt} format={(i) => name(FREQS[i])} />
            <Seg label="도선의 반지름" options={[{ value: 5, label: '반지름 5 mm' }, { value: 10, label: '10 mm' }, { value: 20, label: '20 mm' }] as const} value={radius} onChange={setRadius} />
            <p className="fig-note">
              {f === 0 ? '직류에서는 어디나 전류밀도가 같다.' : <>침투깊이는 <strong>{delta.toFixed(delta < 1 ? 2 : 1)} mm</strong>다. 가운데의 전류밀도는 겉면의 <strong>{middle < 1 ? '1%보다 작고' : `${Math.round(middle)}%이고`}</strong>, 저항은 직류일 때의 <strong>{roundResistance(q).toFixed(2)}배</strong>다.</>}
              {' '}화살표의 길이는 그 도선의 겉면을 100%로 본 전류밀도의 최댓값이다.{q > 1 ? ' 자른 면의 가는 원은 겉에서 침투깊이만큼 들어간 자리다.' : ''}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
