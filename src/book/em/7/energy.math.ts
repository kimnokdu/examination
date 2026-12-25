/** 코일의 에너지. 그림의 회로: 직류 10 V, 저항 5 Ω, 코일 2 H */
export const RL = { V: 10, R: 5, L: 2 };
export const TAU = RL.L / RL.R;
export const FINAL = RL.V / RL.R;
/** 전원을 이어 두는 시간(시정수의 배수). 그 뒤 같은 시간 동안 전원을 빼고 저항으로 닫는다 */
export const HALF = 5;

export const stored = (L: number, i: number) => (L * i * i) / 2;

/** x 는 시정수로 잰 시각(0 ~ 2·HALF). 전류와, 처음부터 모은 전원의 에너지·저항의 열·코일의 에너지 */
export function at(x: number): { i: number; source: number; heat: number; coil: number; on: boolean } {
  const unit = RL.V * FINAL * TAU; // = L I²
  const charge = (y: number) => ({ i: FINAL * (1 - Math.exp(-y)), source: unit * (y - 1 + Math.exp(-y)) });
  if (x <= HALF) {
    const c = charge(x);
    const coil = stored(RL.L, c.i);
    return { ...c, heat: c.source - coil, coil, on: true };
  }
  const top = charge(HALF);
  const i = top.i * Math.exp(-(x - HALF));
  const coil = stored(RL.L, i);
  return { i, source: top.source, heat: top.source - coil, coil, on: false };
}

/**
 * 화면에 적는 값(0.1 J). 더해서 맞고, 열은 줄지 않는다.
 * 이어 둔 동안은 열과 코일을 따로 반올림해 더하고, 뺀 뒤에는 전원의 값을 그때 것으로 두고 열을 차로 낸다
 */
export function shown(x: number): { source: number; heat: number; coil: number } {
  const t = (v: number) => Math.round(v * 10);
  const now = at(x);
  const coil = t(now.coil);
  const end = at(Math.min(x, HALF));
  const source = t(end.heat) + t(end.coil);
  return { source: source / 10, heat: (source - coil) / 10, coil: coil / 10 };
}

const MU0 = 4e-7 * Math.PI;
/** 자계의 에너지 밀도 B²/2μ0μs [J/m³] */
export const density = (B: number, mus = 1) => (B * B) / (2 * MU0 * mus);
/** 두 코일의 에너지. M 은 자속이 도우면 +, 거스르면 − */
export const pairEnergy = (L1: number, L2: number, M: number, i1: number, i2: number) => stored(L1, i1) + stored(L2, i2) + M * i1 * i2;
