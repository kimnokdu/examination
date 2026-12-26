import { useState } from 'react';
import { Vectors, type Vec } from '../../../motion/Vectors';
import { Seg } from '../../../visuals/common/Seg';
import { htmlSub } from '../../../visuals/common/sub';
import { addC, angleDeg, complex, fromPolar, magnitude, mulC, type Complex } from './complex.math';
import { FigFrame } from '../../FigFrame';
import { sum as total } from './three-phase.math';
import { CASES, PICK, VOLTS, type CaseName } from './sequence.math';

const COLORS = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const PARTS = [{ value: 0, label: '영상 V_0' }, { value: 1, label: '정상 V_1' }, { value: 2, label: '역상 V_2' }];
const TERMS = [['V_a', 'V_b', 'V_c'], ['V_a', 'aV_b', 'a²V_c'], ['V_a', 'a²V_b', 'aV_c']];
const U = 0.56;

/** 연산자를 곱해 돌린 뒤 이어 붙이면, 찾는 대칭분은 한 방향으로 쌓이고 나머지는 닫혀서 사라진다 */
export default function SeqExtract() {
  const [name, setName] = useState<CaseName>('lost');
  const [j, setJ] = useState(1);
  const turned = VOLTS[name].map((z, k) => mulC(PICK[j][k], z));
  const sum = total(...turned);
  const size = Math.round((magnitude(sum) / 3) * 10) / 10;
  // 이어 붙인 꺾은선이 가운데에 오게 처음 점을 정한다
  const path = turned.reduce<Complex[]>((p, z) => [...p, addC(p[p.length - 1], z)], [complex(0)]);
  const mid = (i: 're' | 'im') => (Math.max(...path.map((p) => p[i])) + Math.min(...path.map((p) => p[i]))) / 2;
  const [cx, cy] = [180 - mid('re') * U, 100 + mid('im') * U];
  const list: Vec[] = [];
  turned.forEach((z, k) => {
    if (magnitude(z) < 0.5) return;
    list.push({ label: TERMS[j][k], color: COLORS[k], len: magnitude(z) * U, deg: angleDeg(z), from: list[list.length - 1]?.label });
  });
  const third = fromPolar(magnitude(sum) / 3, angleDeg(sum));
  return (
    <FigFrame title="대칭분 하나를 골라내기">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="세 전압을 연산자로 돌려 머리에서 꼬리로 이은 것">
            <Vectors cx={cx} cy={cy} list={list} />
            <circle cx={cx} cy={cy} r={3} fill="var(--text)" />
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 88" role="img" aria-label="이어 붙인 합을 3으로 나눈 것">
            <text x={12} y={18} fontSize="13">합 ÷ 3</text>
            {size < 0.5 ? <><circle cx={180} cy={44} r={3} fill="var(--text)" /><text x={192} y={49} fontSize="13">0</text></>
              : <Vectors cx={180 - (third.re * U) / 2} cy={44 + (third.im * U) / 2} list={[{ label: `V_${j}`, color: 'var(--text)', len: magnitude(third) * U, deg: angleDeg(third), width: 3 }]} />}
          </svg>
          <div className="fig-body">
            <Seg label="구할 대칭분" options={PARTS} value={j} onChange={setJ} />
            <Seg label="전압의 상태" options={CASES} value={name} onChange={setName} />
            <p className="fig-note"><strong>{htmlSub(`V_${j} = ${size} V`)}</strong><br />{size < 0.5 ? '세 화살표가 처음 점으로 돌아와 합이 0이다.' : '처음 점에서 마지막 끝까지의 3분의 1이다.'}<br />상전압은 100 V를 바탕으로 정한 예다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
