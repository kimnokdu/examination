/** 전계 속의 쌍극자 그림의 셈. 전계의 세기 s 는 막대의 끝을 1로 본 값이다. 방향은 +x */
export type Kind = 'turn' | 'stretch';
export type P3 = [number, number, number];

/** 쌍극자의 수(3 × 3 × 2) */
export const N = 18;
/** 막대 끝에서 쌍극자가 전계 쪽을 향한 정도(cos θ 의 평균). 실제보다 아주 크게 잡았다 */
export const TOP = 0.8;
/** 한 겉면에 놓을 수 있는 분극전하의 알 수(모두 전계 쪽으로 섰을 때) */
export const FACE = 20;

/** 전계가 없을 때의 방향. 서로 반대인 짝 아홉이라 더하면 0이다 */
export const START: readonly P3[] = Array.from({ length: N }, (_, i) => {
  const k = Math.floor(i / 2);
  const z = 1 - (2 * k + 1) / 18;
  const r = Math.sqrt(1 - z * z);
  const phi = k * 2.399963;
  const sign = i % 2 ? -1 : 1;
  return [sign * z, sign * r * Math.cos(phi), sign * r * Math.sin(phi)];
});

/** 처음 방향에 전계 쪽으로 k 만큼 더해 길이를 1로 맞춘 방향 */
const lean = (u: P3, k: number): P3 => {
  const v: P3 = [u[0] + k, u[1], u[2]];
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
};
export const meanCos = (dirs: readonly P3[]) => dirs.reduce((s, d) => s + d[0], 0) / dirs.length;

/** 분극의 세기(쌍극자가 모두 전계 쪽으로 섰을 때를 1로). 보통의 유전체처럼 전계에 비례한다 */
export const polarization = (s: number) => TOP * s;

/** 돌아서는 분자의 방향. cos θ 의 평균이 polarization(s) 가 되는 k 를 반으로 좁혀 찾는다 */
export function turned(s: number): P3[] {
  const goal = polarization(s);
  let [lo, hi] = [0, 50];
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (meanCos(START.map((u) => lean(u, mid))) < goal) lo = mid; else hi = mid;
  }
  return START.map((u) => lean(u, s === 0 ? 0 : lo));
}

/** 한 겉면의 분극전하 알 수. 분극의 세기에 비례한다 */
export const faceCount = (s: number) => Math.round(FACE * polarization(s));

/** 유전체가 있는 평행판에서 진전하의 D 를 1로 본 세 양. D = ε₀E + P */
export function parts(er: number) {
  return { D: 1, e0E: 1 / er, P: 1 - 1 / er };
}
/** 판 사이의 선을 LINES 가닥으로 볼 때 유전체 속에 남는 ε₀E 의 선과 P 의 선 */
export const LINES = 12;
export function lines(er: number) {
  const inside = LINES / er;
  return { D: LINES, e0E: inside, P: LINES - inside };
}
