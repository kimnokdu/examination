import { Arrow } from '../visuals/common/Arrow';
import { polar } from '../visuals/common/geom';
import { spotPicker, type Segment, type Spot } from '../visuals/common/spots';
import { svgSub } from '../visuals/common/sub';

export interface Vec {
  /** 이름이자 다른 벡터가 from 으로 부르는 말 */
  label: string;
  color: string;
  /** 크기(그림 눈금)와 각(도, 반시계) */
  len: number;
  deg: number;
  /** 이 벡터의 끝에 이어 붙인다 */
  from?: string;
  dash?: boolean;
  width?: number;
}

/** 이름표의 어림 폭: 한글 1em, 나머지 0.62em */
const widthOf = (s: string) => [...s.replace(/[_{}]/g, '')].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? 13 : 8), 0);

/** 벡터 여러 개. 이름은 화살표와 다른 이름에 걸리지 않는 자리를 골라 적는다. (cx, cy) 는 처음 점 */
export function Vectors({ cx, cy, list }: { cx: number; cy: number; list: readonly Vec[] }) {
  const tips = new Map<string, [number, number]>();
  const drawn = list.map((v) => {
    const [x1, y1] = v.from ? tips.get(v.from) ?? [cx, cy] : [cx, cy];
    const [x2, y2] = polar(x1, y1, v.len, v.deg);
    tips.set(v.label, [x2, y2]);
    return { v, x1, y1, x2, y2 };
  });
  const pick = spotPicker(drawn.map((d): Segment => [d.x1, d.y1, d.x2, d.y2]));
  return (
    <g>
      {drawn.map(({ v, x1, y1, x2, y2 }) => (v.len < 0.5 ? null : <Arrow key={v.label} x1={x1} y1={y1} x2={x2} y2={y2} color={v.color} width={v.width ?? 2.4} dashed={v.dash} head={10} />))}
      {drawn.map(({ v, x1, y1, x2, y2 }) => {
        if (v.len < 6) return null;
        const [ox, oy] = polar(0, 0, 1, v.deg); // 화살표 방향
        const at = (x: number, y: number, dx: number, dy: number, r: number): Spot => [x + dx * r, y + dy * r + 4, dx > 0.35 ? 'start' : dx < -0.35 ? 'end' : 'middle'];
        const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
        const spots = [7, 11, 16].flatMap((r) => [at(x2, y2, ox, oy, r), at(mx, my, oy, -ox, r + 2), at(mx, my, -oy, ox, r + 2), at(x2, y2, oy, -ox, r + 2), at(x2, y2, -oy, ox, r + 2)]);
        const [x, y, anchor] = pick(widthOf(v.label), spots, 5) ?? spots[0];
        return <text key={v.label} x={x} y={y} textAnchor={anchor} fontSize="13" fill={v.color}>{svgSub(v.label)}</text>;
      })}
    </g>
  );
}
