/** 과전류 보호(2-3)의 값 */

/** 정해진 시간 안에 동작(용단)하게 하는 전류가 정격의 몇 배인가(표 212.3-1, 212.3-2, 212.3-4). 퓨즈는 16 A 이상의 값 */
export const DEVICES = {
  industrial: { name: '산업용 배선차단기', factor: 1.3 },
  home: { name: '주택용 배선차단기', factor: 1.45 },
  fuse: { name: 'gG 퓨즈', factor: 1.6 },
} as const;
export type Device = keyof typeof DEVICES;

/** 곱셈의 꼬리(0.1+0.2 같은)를 지운다 */
const clean = (v: number) => Math.round(v * 1e6) / 1e6;

export interface Coordination {
  i2: number;
  /** 1.45 I_Z */
  limit: number;
  /** I_B ≤ I_n, I_n ≤ I_Z, I_2 ≤ 1.45 I_Z */
  load: boolean;
  wire: boolean;
  over: boolean;
}

export function coordinate(ib: number, inom: number, iz: number, device: Device): Coordination {
  const i2 = clean(DEVICES[device].factor * inom);
  const limit = clean(1.45 * iz);
  return { i2, limit, load: ib <= inom, wire: inom <= iz, over: i2 <= limit };
}

/** 구리 선도체, PVC 70 ℃ 절연, 300 mm² 이하의 k (표 212.5-1) */
export const K_PVC = 115;

/** 단락전류 I[A]가 흐를 때 절연의 허용온도에 이르는 시간[s] (식 212.5-1). 5초 이하에서 쓴다 */
export const limitTime = (s: number, current: number, k = K_PVC) => ((k * s) / current) ** 2;

/** 시각 t 까지 쌓인 I²t 가 한계 (kS)² 의 몇 배인가. 차단기는 off 초에 끊는다 */
export const heat = (t: number, off: number, s: number, current: number) => (Math.min(t, off) * current * current) / (K_PVC * s) ** 2;

/** 화면에 적는 값. 반올림하면 "0.70초에 닿는데 0.7초는 넘는다"처럼 판정과 어긋나므로, 시간은 버리고 배수는 1에서 먼 쪽으로 잘라 적는다 */
export const shownTime = (t: number) => Math.floor(t * 100 + 1e-9) / 100;
export const shownRatio = (r: number) => (r > 1 ? Math.ceil(r * 100 - 1e-9) : Math.floor(r * 100 + 1e-9)) / 100;

/** 그림의 세로축 끝(한계의 몇 배) */
export const GRAPH_TOP = 2;

/** 시각 t 까지 그리는 선. rise 는 오름이 끝나는 시각(축 끝에 닿으면 거기서 자른다), out 은 축 밖인가 */
export function trace(t: number, off: number, s: number, current: number) {
  const rise = Math.min(t, off, GRAPH_TOP * limitTime(s, current));
  return { rise, level: heat(rise, off, s, current), out: heat(t, off, s, current) > GRAPH_TOP + 1e-9 };
}
