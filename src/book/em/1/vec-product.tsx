import { Stage } from '../../../stage/Stage';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { A, bVec, cross, dot } from './vec-product.math';
import type { ProductParams } from './vec-product.scene';

const scene = () => import('./vec-product.scene');
const VIEW = { az: 38, el: 28, dist: 11.5, target: [0.2, 0.4, 0.4] as [number, number, number] };
const TOP = { az: -90, el: 80, dist: 12.4, target: [-0.1, 0, 0.8] as [number, number, number] };
const STEPS: { title: string; text: string; p: ProductParams }[] = [
  { title: '그림자를 잰다', p: { theta: 60, b: 1.5, show: 'dot', order: 'ab' },
    text: 'B의 끝에서 A 쪽 직선에 수직으로 내린 **그림자**의 길이가 B cos θ다. 여기에 A를 곱한 수가 **내적**이다.' },
  { title: '둔각이면 음수', p: { theta: 120, b: 1.5, show: 'dot', order: 'ab' },
    text: '각이 90°를 넘으면 그림자가 A의 **반대쪽**에 생긴다. 내적이 음수가 된다.' },
  { title: '넓이와 세운 화살표', p: { theta: 60, b: 1.5, show: 'cross', order: 'ab' },
    text: '**외적**은 벡터다. 크기는 두 벡터가 만드는 평행사변형의 넓이이고, 방향은 그 면에 수직이다.' },
  { title: '순서를 바꾸면', p: { theta: 60, b: 1.5, show: 'cross', order: 'ba' },
    text: 'B에서 A로 오른손을 감으면 엄지가 아래를 향한다. 넓이는 같고 방향만 거꾸로다.' },
];

const num = (v: number) => minus(String(Math.round(v * 100) / 100 || 0));

/** 내적은 한 벡터가 다른 벡터 쪽으로 드리운 그림자(수)이고, 외적은 두 벡터에 모두 수직인 화살표다 */
export default function VecProduct() {
  const { p, change, guide } = useGuided(STEPS);
  const b = bVec(p.b, p.theta);
  const c = p.order === 'ab' ? cross(A, b) : cross(b, A);
  return (
    <FigFrame title="두 벡터의 곱 두 가지">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={p.show === 'dot' ? TOP : VIEW} big={big} aspect={0.66} label="바닥에 놓인 두 화살표 A와 B, B의 그림자 또는 평행사변형과 세워진 화살표" />
          <div className="fig-body">
            <p className="fig-note" style={{ minHeight: 0 }}>
              A = 2, B = {num(p.b)}, θ = {p.theta}° {p.show === 'dot'
                ? <>→ 내적 <strong>{num(dot(A, b))}</strong></>
                : <>→ {p.order === 'ab' ? 'A×B' : 'B×A'}의 크기 <strong>{num(Math.abs(c[2]))}</strong>, {c[2] > 0 ? '위쪽' : c[2] < 0 ? '아래쪽' : '방향 없음'}</>}
            </p>
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="곱" options={[{ value: 'dot', label: '내적' }, { value: 'cross', label: '외적' }] as const} value={p.show} onChange={(show) => change({ show })} />
              {p.show === 'cross' && <Seg label="순서" options={[{ value: 'ab', label: 'A×B' }, { value: 'ba', label: 'B×A' }] as const} value={p.order} onChange={(order) => change({ order })} />}
              <Slider label="A에서 B까지 각 θ" min={0} max={360} step={15} value={p.theta} onChange={(theta) => change({ theta })} format={(v) => `${v}°`} />
              <Slider label="B의 크기" min={0.5} max={1.5} step={0.25} value={p.b} onChange={(v) => change({ b: v })} />
              <p className="fig-note">θ는 위에서 볼 때 시계 반대쪽으로 잰 각이다. 180°를 넘으면 사이각은 360° − θ이고 A×B가 아래를 향한다. 외적 화살표의 길이는 넓이에 비례하게 그렸다.</p>
            </details>
          </div>
        </>
      )}
    </FigFrame>
  );
}
