import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { live, NETS, supplied, type Fault, type Form } from './feeder.math';

const FORMS = [{ value: 'radial', label: '방사상' }, { value: 'loop', label: '루프' }, { value: 'bank', label: '저압뱅킹' }, { value: 'net', label: '네트워크' }] as const;
/** 정전이 되는 범위를 한 문장으로 */
const SAY: Record<Form, Record<Fault, string>> = {
  radial: {
    none: '전기가 가는 길이 하나뿐이고 가지만 뻗는다.',
    trunk: '길이 하나뿐이라 뒤에 달린 수용가가 모두 꺼진다.',
    far: '뒤 구간의 개폐기를 열면 그 앞의 두 곳만 다시 산다.',
    branch: '분기선의 퓨즈가 열려 그 가지 하나만 꺼진다.',
  },
  loop: {
    none: '간선이 고리여서 어느 점에나 길이 둘이다.',
    trunk: '고장 구간의 양 끝을 열면 반대쪽 길로 모두 받는다.',
    far: '고장 구간만 떼어 낸다. 수용가는 모두 반대쪽에서 받는다.',
    branch: '분기선은 길이 하나라 그 수용가는 꺼진다.',
  },
  bank: {
    none: '변압기의 저압선을 서로 이었다. 고압선은 하나다.',
    trunk: '고압선이 하나라 변압기가 모두 죽는다.',
    far: '이웃 변압기가 저압선으로 대신 댄다. 용량의 여유가 있어야 한다.',
    branch: '인입선은 길이 하나라 그 수용가는 꺼진다.',
  },
  net: {
    none: '고압선 두 회선과 그물 같은 저압선으로 받는다.',
    trunk: '남은 회선이 댄다. 죽은 회선 쪽 프로텍터는 열린다.',
    far: '그 변압기만 빠지고 이웃이 저압선으로 대신 댄다.',
    branch: '인입선은 길이 하나라 그 수용가는 꺼진다.',
  },
};

/** 배전선의 형태마다 같은 고장에도 정전이 되는 범위가 다르다 */
export default function FeederForms() {
  const [form, setForm] = useState<Form>('radial');
  const [fault, setFault] = useState<Fault>('none');
  const net = NETS[form];
  const on = live(net, fault);
  const spot = fault === 'none' ? undefined : net.faults[fault];
  const faults = [{ value: 'none' as Fault, label: '정상' }, ...(['trunk', 'far', 'branch'] as const).map((f) => ({ value: f as Fault, label: net.faults[f]!.name }))];
  return (
    <FigFrame title="고장이 나면 어디까지 꺼질까">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 218" role="img" aria-label="변전소에서 수용가까지의 배전선. 고장 난 곳과 전기를 받는 수용가를 보인다">
            {net.edges.map((x) => {
              const [a, b] = [net.nodes[x.a], net.nodes[x.b]];
              const cut = x.open?.includes(fault);
              const energized = !cut && on.has(x.a) && on.has(x.b);
              const tr = net.transformers.includes(x.id);
              // 네트워크의 변압기는 둘째 회선과 만나는 자리를 피해 같은 높이에 놓는다
              const [mx, my] = [(a[0] + b[0]) / 2, form === 'net' ? 86 : (a[1] + b[1]) / 2];
              // 둘째 회선은 첫 회선에서 내려오는 선을 이어지지 않고 넘어간다
              const hop = form === 'net' && x.id === 'tb' ? `H${net.nodes.a[0] - 8}A8 8 0 0 1 ${net.nodes.a[0] + 8} ${a[1]}` : '';
              return (
                <g key={x.id}>
                  <path d={`M${a.join(' ')}${hop}L${b.join(' ')}`} fill="none" stroke={energized ? 'var(--text)' : 'var(--muted)'} strokeWidth={energized ? 2.4 : 1.4} strokeDasharray={energized ? undefined : '4 5'} />
                  {tr && [-5, 5].map((d) => <circle key={d} cx={mx} cy={my + d} r={8} fill="var(--surface)" stroke={energized ? 'var(--text)' : 'var(--muted)'} strokeWidth={1.6} />)}
                </g>
              );
            })}
            {Object.entries(net.nodes).filter(([id]) => net.edges.filter((x) => x.a === id || x.b === id).length > 2).map(([id, [x, y]]) => (
              <circle key={id} cx={x} cy={y} r={3.5} fill={on.has(id) ? 'var(--text)' : 'var(--muted)'} />
            ))}
            {net.sources.map((s) => {
              const [x, y] = net.nodes[s];
              return <rect key={s} x={x - 22} y={y - 12} width={22} height={24} rx={3} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.8} />;
            })}
            <Txt x={form === 'loop' ? 42 : 4} y={form === 'loop' ? 89 : form === 'net' ? 84 : 74} anchor="start">변전소</Txt>
            {net.loads.map((l, i) => {
              const [x, y] = net.nodes[l];
              const lit = on.has(l);
              return (
                <g key={l}>
                  <path d={`M${x - 13} ${y + 9}L${x} ${y - 2}L${x + 13} ${y + 9}V${y + 24}H${x - 13}Z`} fill={lit ? 'var(--ok)' : 'none'} fillOpacity={0.25} stroke={lit ? 'var(--ok)' : 'var(--bad)'} strokeWidth={1.8} />
                  {!lit && <path d={`M${x - 6} ${y + 10}L${x + 6} ${y + 20}M${x + 6} ${y + 10}L${x - 6} ${y + 20}`} stroke="var(--bad)" strokeWidth={2} />}
                  <Txt x={x} y={y + 40} color={lit ? 'var(--ok)' : 'var(--bad)'}>{`${'가나다'[i]} ${lit ? '받음' : '정전'}`}</Txt>
                </g>
              );
            })}
            {spot && (
              <g>
                <path d={`M${spot.at[0] + 4} ${spot.at[1] - 13}L${spot.at[0] - 6} ${spot.at[1] + 2}H${spot.at[0] + 1}L${spot.at[0] - 4} ${spot.at[1] + 13}L${spot.at[0] + 7} ${spot.at[1] - 3}H${spot.at[0]}Z`} fill="var(--bad)" />
              </g>
            )}
          </svg>
          <div className="fig-body">
            <Seg label="배전선의 형태" options={FORMS} value={form} onChange={setForm} />
            <Seg label="고장 난 곳" options={faults} value={fault} onChange={setFault} />
            <p className="fig-note">
              <strong>{`수용가 3곳 가운데 ${supplied(form, fault)}곳이 받는다.`}</strong><br />
              {SAY[form][fault]}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
