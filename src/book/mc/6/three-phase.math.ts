/** 3상 정류자기의 셈. 각은 모두 전기각(도) */
const sin = (d: number) => Math.sin((d * Math.PI) / 180);
const cos = (d: number) => Math.cos((d * Math.PI) / 180);

/**
 * 3상 직권. 고정자와 회전자의 기자력은 크기가 같고, 회전자 쪽이 회전자계와 반대쪽으로 b 도 뒤에 있다.
 * 자화리액턴스를 1, 누설리액턴스를 0.2 로 두고 저항은 무시한다. n 은 속도(동기속도 = 1)
 */
export const LEAK3 = 0.2;
export function series3(b: number, n: number) {
  const s = 1 - n;
  const [r, x] = [(1 - s) * sin(b), (1 + s) * (1 + cos(b)) + LEAK3];
  const I = 1 / Math.hypot(r, x);
  return { r, x, I, T: I * I * sin(b), pf: r / Math.hypot(r, x) };
}

/** 시라게 전동기: 2차의 정지 전압 200 V, 조정권선에서 꺼내는 전압의 최댓값(브러시가 180° 벌어질 때) 120 V */
export const SCHRAGE = { E2: 200, Ecm: 120 } as const;
/** 브러시 쌍을 벌린 각 th 에 따른 조정전압. 엇갈리면 음수 */
export const control = (th: number) => SCHRAGE.Ecm * sin(th / 2);
/** 무부하 속도(동기속도 = 1) */
export const noLoad = (th: number) => 1 - control(th) / SCHRAGE.E2;

/**
 * 3상 분권의 벡터도. E₂ = 1, 토크를 내는 전류 = 1 이 되게 잡았다. ec 는 조정전압, psi 는 그것이 늦은 각.
 * 2차 리액턴스는 슬립 주파수가 낮아 무시한다
 */
export const SH = { rI: 0.06, I0: 0.6 } as const;
export function shunt3(ec: number, psi: number) {
  const s = ec * cos(psi) + SH.rI;
  const lead = (ec * sin(psi)) / SH.rI;
  const q = lead - SH.I0;
  return { s, lead, q, drop: [SH.rI, ec * sin(psi)] as const, pf: 1 / Math.hypot(1, q) };
}

/** 정류자형 주파수 변환기: 자계와 반대쪽으로 n(동기속도 = 1)으로 돌릴 때 브러시의 주파수 비. 음수면 상회전이 거꾸로다 */
export const ratio = (n: number) => 1 - n;
