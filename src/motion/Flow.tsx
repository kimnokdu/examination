/**
 * 길을 따라 흐르는 점(전류, 물, 전력). at 은 흐른 거리(그림 눈금)이고 음수면 거꾸로 흐른다.
 * 교류처럼 앞뒤로 흔들리는 흐름은 at 에 sin 을 넣는다.
 */
export function Flow({ d, at, gap = 15, r = 2.6, color = 'var(--flow)', opacity = 1 }: { d: string; at: number; gap?: number; r?: number; color?: string; opacity?: number }) {
  return <path className="flow" d={d} fill="none" stroke={color} strokeWidth={r * 2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`0 ${gap}`} strokeDashoffset={-(at % gap)} opacity={opacity} />;
}
