import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import type { BankParams } from './bank-wiring.scene';
import { CONNS, type Conn } from './connection.math';

const scene = () => import('./bank-wiring.scene');
const VIEW: View = { az: 18, el: 34, dist: 16.8, target: [0.2, 0.15, 0.3] };
const HOW = {
  D: '한 대의 끝(V)을 다음 대가 붙은 선에 이어 셋이 고리가 된다.',
  Y: '셋의 끝(V)을 한 점(중성점)에 모은다.',
  V: 'Δ에서 3호를 뗀 꼴이다. 선은 셋 그대로다.',
};

/** 단상 변압기 세 대의 단자를 어떻게 이으면 Δ, Y, V 가 되는가 */
export default function BankWiring() {
  const [conn, setConn] = useState<Conn>('DD');
  const [side, setSide] = useState<BankParams['side']>('primary');
  const p = useMemo<BankParams>(() => ({ conn, side }), [conn, side]);
  const [a, b] = [conn[0] as keyof typeof HOW, conn[1] as keyof typeof HOW];
  return (
    <FigFrame title="단상 변압기 세 대 잇기">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEW} big={big} aspect={0.78} label="단상 변압기 세 대의 1차 단자와 2차 단자를 3상 선에 잇는 3D 그림" />
          <div className="fig-body">
            <Seg label="결선(1차-2차)" options={CONNS} value={conn} onChange={setConn} />
            <Seg label="보는 쪽" options={[{ value: 'primary', label: '1차(뒤)' }, { value: 'secondary', label: '2차(앞)' }, { value: 'both', label: '둘 다' }]} value={side} onChange={setSide} />
            <p className="fig-note">
              {side !== 'secondary' && <>1차 {a === 'D' ? 'Δ' : a}: {HOW[a]} </>}
              {side !== 'primary' && <>2차 {b === 'D' ? 'Δ' : b}: {HOW[b].replace('(V)', '(v)')}</>}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
