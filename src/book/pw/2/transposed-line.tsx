import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { phaseInductance, slot, slotDistance } from './line-constants.math';
import type { LineParams } from './transposed-line.scene';

const scene = () => import('./transposed-line.scene');
const SIDE: View = { az: 40, el: 30, dist: 13 };
const TOP: View = { az: 0, el: 82, dist: 16.5 };
const FRONT: View = { az: 26, el: 40, dist: 13 };

type Step = { title: string; text: string; p: LineParams; view: View };
const STEPS: Step[] = [
  { title: '연가하지 않은 선로', view: SIDE, p: { transposed: false, follow: -1 }, text: '세 전선이 수평으로 나란히 끝까지 간다. b상은 늘 **가운데**라서 다른 두 선과 가깝고, a상과 c상은 바깥이다. 왼쪽·오른쪽은 1구간 쪽 끝에서 선로를 바라볼 때의 말이다. 표의 L 이 b상만 작다.' },
  { title: '세 구간으로 나누어 자리를 바꾼다', view: SIDE, p: { transposed: true, follow: -1 }, text: '선로를 길이가 같은 세 구간으로 나누고, 경계의 지지물에서 자리를 한 칸씩 옮긴다. 끝 자리의 선은 위로 넘겨 반대쪽 끝으로 보낸다.' },
  { title: 'a상만 따라간다', view: TOP, p: { transposed: true, follow: 0 }, text: '1구간 쪽에서 내려다보면 a상은 1구간에서 왼쪽, 2구간에서 가운데, 3구간에서 오른쪽에 있다. **세 자리를 한 번씩** 지난다.' },
  { title: 'c상도 세 자리를 지난다', view: FRONT, p: { transposed: true, follow: 2 }, text: '1구간 쪽에서 보아 c상은 오른쪽, 왼쪽, 가운데의 차례다. 세 상 모두 같은 세 자리를 거치므로 선로 전체의 L 과 C 가 같아진다.' },
];

const D = 5;
const R = 0.015;
const SLOT_NAMES = ['왼쪽', '가운데', '오른쪽'];
const COL = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const X = [28, 96, 168, 240, 318];

/** 세 상이 구간마다 앉는 자리와, 그 자리에서 다른 두 선까지의 거리(기하평균), 세 구간 평균 L */
function Table({ p }: { p: LineParams }) {
  return (
    <svg className="viz-svg" viewBox="0 0 360 112" role="img" aria-label="상마다 구간별 자리와 평균 인덕턴스">
      {['상', '1구간', '2구간', '3구간'].map((t, i) => <text key={t} x={X[i]} y={16} fontSize="12" textAnchor="middle" fill="var(--muted)">{t}</text>)}
      <text x={X[4]} y={16} fontSize="12" textAnchor="middle" fill="var(--muted)">L [mH/km]</text>
      <line x1={14} y1={24} x2={352} y2={24} stroke="var(--line)" />
      {[0, 1, 2].map((ph) => {
        const y = 45 + ph * 28;
        const dim = p.follow >= 0 && p.follow !== ph;
        return (
          <g key={ph} opacity={dim ? 0.35 : 1}>
            <text x={X[0]} y={y} fontSize="13" fontWeight={700} textAnchor="middle" fill={COL[ph]}>{'abc'[ph]}</text>
            {[0, 1, 2].map((k) => {
              const at = slot(ph, k, p.transposed);
              return <text key={k} x={X[k + 1]} y={y} fontSize="12" textAnchor="middle" fill={COL[ph]}>{`${SLOT_NAMES[at]} ${slotDistance(at, D).toFixed(1)}`}</text>;
            })}
            <text x={X[4]} y={y} fontSize="13" textAnchor="middle" fill={COL[ph]}>{svgSub(phaseInductance(ph, D, R, p.transposed).toFixed(3))}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** 연가하면 각 상이 세 자리를 한 번씩 지나 선로 전체의 선로정수가 같아진다 */
export default function TransposedLine() {
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="연가한 3상 선로">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.72} label="세 전선이 구간의 경계에서 자리를 바꾸는 3D 그림" />
          <div className="fig-body">
            <Table p={p} />
            <p className="fig-note">표의 수는 그 자리에서 다른 두 선까지 거리의 기하평균 [m] (이웃 간격 5 m, 반지름 1.5 cm). 왼쪽·오른쪽은 1구간 쪽 끝에서 바라본 자리다. 지지물에서 전선을 잇는 방식은 줄여 그렸다. L 은 거리만으로 어림한 값이다. 구간은 실제보다 훨씬 짧게 그렸다.</p>
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="연가" options={[{ value: true, label: '연가함' }, { value: false, label: '연가 안 함' }]} value={p.transposed} onChange={(transposed) => change({ transposed })} />
              <Seg label="따라갈 상" options={[{ value: -1, label: '모두' }, { value: 0, label: 'a상' }, { value: 1, label: 'b상' }, { value: 2, label: 'c상' }]} value={p.follow} onChange={(follow) => change({ follow })} />
            </details>
          </div>
        </>
      )}
    </FigFrame>
  );
}
