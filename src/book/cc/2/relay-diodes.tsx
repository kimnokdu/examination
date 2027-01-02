import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Ground, Nodes, Sym, Txt, Wire, type Pt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { solid, type Solid } from './relay.math';

const LIVE = 'var(--flow)', DEAD = 'var(--text)';
const W = ({ pts, on }: { pts: readonly Pt[]; on: boolean }) => <Wire pts={pts} color={on ? LIVE : DEAD} width={on ? 3.2 : 1.6} />;
const look = (on: boolean) => ({ color: on ? LIVE : DEAD, width: on ? 3 : 1.8 });

/** 굵은 선은 전류가 흐르는 길이다. AND는 낮은 입력이 출력을 끌어내리고, OR는 높은 입력이 밀어 올리며, 트랜지스터는 입력이 높을 때 출력을 접지에 잇는다. */
export default function RelayDiodes() {
  const [kind, setKind] = useState<Solid>('AND');
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const { out, paths } = solid(kind, a, b);
  const any = paths.some(Boolean);
  const diodes = kind !== 'NOT';
  const say = kind === 'AND'
    ? (any ? '낮은 입력 쪽 다이오드가 도통해 출력을 끌어내린다. 전원 전압은 거의 저항에 걸린다.' : '두 다이오드가 모두 막혀 저항에 전류가 흐르지 않는다. 출력은 전원만큼 높다.')
    : kind === 'OR'
      ? (any ? '높은 입력 쪽 다이오드가 도통해 출력을 밀어 올린다.' : '밀어 올리는 입력이 없다. 저항이 출력을 접지 전위로 붙든다.')
      : (a ? '베이스 전류가 흘러 트랜지스터가 도통한다. 출력이 접지에 이어져 낮다.' : '트랜지스터가 차단된다. 출력은 저항을 거쳐 전원만큼 높다.');
  return <FigFrame title="반도체로 만든 세 기본 회로">{() => <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 236" role="img" aria-label={`${kind} 회로. 출력은 ${out}이다`}>
      <g color="var(--text)">
        {kind !== 'OR' && <>
          <Nodes at={[[210, 24]]} /><Txt x={222} y={22} anchor="start" size={14}>전원 (높음)</Txt>
          <Sym kind="R" x={210} y={24} rot={90} len={66} {...look(any)} label="저항" />
        </>}
        {diodes && [a, b].map((v, i) => {
          const y = 110 + 48 * i, on = paths[i];
          return <g key={i}>
            <Txt x={12} y={y + 5} anchor="start" size={14}>{`${i ? 'B' : 'A'} = ${v}`}</Txt>
            <W pts={[[58, y], [84, y]]} on={on} />
            {kind === 'AND' ? <Sym kind="D" x={210} y={y} rot={180} len={126} {...look(on)} /> : <Sym kind="D" x={84} y={y} len={126} {...look(on)} />}
            <Nodes at={[[58, y]]} />
          </g>;
        })}
        {kind === 'AND' && <><W pts={[[210, 90], [210, 110]]} on={any} /><W pts={[[210, 110], [210, 158]]} on={paths[1]} /></>}
        {kind === 'OR' && <>
          <W pts={[[210, 90], [210, 110]]} on={false} /><W pts={[[210, 110], [210, 158]]} on={paths[0]} />
          <Sym kind="R" x={210} y={158} rot={90} len={52} {...look(any)} label="저항" /><Ground x={210} y={210} />
        </>}
        {kind === 'NOT' && <>
          <Txt x={12} y={135} anchor="start" size={14}>{`A = ${a}`}</Txt><Nodes at={[[58, 130]]} />
          <W pts={[[58, 130], [84, 130]]} on={any} /><Sym kind="R" x={84} y={130} len={66} {...look(any)} label="저항" />
          <W pts={[[150, 130], [184, 130]]} on={any} />
          <circle cx={197} cy={130} r={27} fill="none" stroke="var(--muted)" strokeWidth={1.4} />
          <W pts={[[184, 114], [184, 146]]} on={any} />
          <W pts={[[210, 90], [210, 110], [184, 123]]} on={any} />
          <W pts={[[184, 137], [210, 150], [210, 196]]} on={any} />
          <polygon points="208,149 197,149 201,140" fill={any ? LIVE : DEAD} />
          <Ground x={210} y={196} />
          <Txt x={232} y={135} anchor="start">트랜지스터</Txt>
        </>}
        <W pts={[[210, 90], [286, 90]]} on={false} />
        <Nodes at={[[210, 90], [286, 90], ...(diodes ? [[210, 110] as const] : [])]} />
        <Txt x={294} y={95} anchor="start" size={14}>{`출력 ${out}`}</Txt>
      </g>
    </svg>
    <Seg label="회로" options={(['AND', 'OR', 'NOT'] as const).map((value) => ({ value, label: value }))} value={kind} onChange={setKind} />
    <Slider label="입력 A" min={0} max={1} step={1} value={a} onChange={setA} />
    {diodes && <Slider label="입력 B" min={0} max={1} step={1} value={b} onChange={setB} />}
    <p className="fig-note">{any && '굵은 선에 전류가 흐른다. '}{say}</p>
  </div>}</FigFrame>;
}
