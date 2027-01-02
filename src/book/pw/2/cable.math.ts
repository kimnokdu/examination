export const layers = ['도체', '내부 반도전층', '절연체', '외부 반도전층', '금속 차폐층', '방식층'];
/** 층의 바깥 반지름. 얇은 층은 두껍게 잡았다 */
export const radius = [0.32, 0.42, 0.74, 0.83, 0.94, 1.08];
export function layerTop(i: number, mode: number) {
  return 1.8 - (mode ? 0 : 0.57 * i);
}
/** 도체의 소선: 가운데 1, 첫 겹 6, 다음 겹 12. 소선의 반지름과 겹마다의 자리 */
export const STRAND = radius[0] / 5;
export const strands = [0, 1, 2].flatMap((k) => Array.from({ length: k ? 6 * k : 1 }, (_, i) => ({ ring: k, r: 2 * STRAND * k, a: (2 * Math.PI * i) / (k ? 6 * k : 1) })));
/** 단면에서 층의 이름을 잇는 선: 층의 한가운데에서 케이블 밖까지 */
export const leaders = layers.map((_, i) => {
  const a = ([125, 55, 180, 0, 235, 305][i] * Math.PI) / 180;
  const mid = ((radius[i - 1] ?? 0) + radius[i]) / 2;
  return { from: [mid * Math.cos(a), mid * Math.sin(a)], to: [1.28 * Math.cos(a), 1.28 * Math.sin(a)] };
});
export const VIEWS = [
  { az: 0, el: 26, dist: 10 },
  { az: 0, el: 84, dist: 7.6, target: [0, 1.8, 0] as [number, number, number] },
];

/** 머레이 루프: 케이블 길이 [m], 두 비례변의 합 [Ω], 이은 두 선 전체의 저항 [Ω] */
export const LENGTH = 1200;
export const ARMS = 100;
export const LOOP = 0.6;
/** 그림에 감추어 둔 세 케이블의 고장 거리 [m] */
export const HIDDEN = [864, 408, 672];
/** 직접 쪽 비례변이 P 일 때 평형이라면 고장까지의 거리 */
export const distance = (P: number) => (2 * LENGTH * P) / ARMS;
/**
 * 검류계 두 끝의 전위차(전원 전압을 1 로 본 값). 전원은 두 비례변이 만나는 곳과 땅 사이에 있고 전류는 고장점에서 땅으로 나간다.
 * + 이면 고장선 쪽 끝의 전위가 높다. P 가 모자란 것이다
 */
export function unbalance(P: number, x: number) {
  const near = (LOOP * x) / (2 * LENGTH);
  const far = LOOP - near;
  return near / (P + near) - far / (ARMS - P + far);
}
/** 바늘이 기운 각(도). 멀면 끝에서 멈춘다 */
export const needle = (P: number, x: number) => (P === (x * ARMS) / (2 * LENGTH) ? 0 : 55 * Math.tanh(unbalance(P, x) / 0.0025));
