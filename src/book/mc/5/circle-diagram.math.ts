/**
 * 5-4절 시험과 원선도의 식. 여자 가지를 전원 단자에 둔 간이 등가회로(1상)라서
 * 2차 전류의 끝이 정확히 원을 그리고, 세로선의 토막이 정확히 전력이 된다.
 */

/** 원선도 그림의 모형. Iw, Im 은 무부하 전류의 유효분과 늦은 무효분. 토막이 보이도록 Iw 를 크게 잡았다 */
export const DIAG = { V: 220, r1: 0.5, r2: 0.4, X: 2, Iw: 4, Im: 10 };
export const DIAMETER = DIAG.V / DIAG.X;

/** 슬립 s 의 1차 전류 끝점. x 는 전압보다 90° 늦은 성분, y 는 전압과 같은 성분 [A]. s = Infinity 도 된다 */
export function point(s: number, m = DIAG) {
  if (s === 0) return { a: 0, b: 0, x: m.Im, y: m.Iw };
  const R = m.r1 + (s === Infinity ? 0 : m.r2 / s);
  const d = R * R + m.X * m.X;
  const [a, b] = [(m.V * R) / d, (m.V * m.X) / d];
  return { a, b, x: m.Im + b, y: m.Iw + a };
}

/** P 에서 내린 세로선의 토막 [A]. 3·V 를 곱하면 3상 전력이 된다 */
export function parts(s: number, m = DIAG) {
  const p = point(s, m);
  const [RU, QR] = [(m.r1 * p.b) / m.X, (m.r2 * p.b) / m.X];
  return { UV: m.Iw, RU, QR, PQ: p.a - RU - QR, PR: p.a - RU, PV: p.y };
}

/** 화면에 적는 전력 [kW]. 적힌 토막을 더하면 1차 입력이 된다 */
export function shownParts(s: number) {
  const k = (amp: number) => Math.round((3 * DIAG.V * amp) / 10) / 100;
  const two = (x: number) => Math.round(x * 100) / 100;
  const t = parts(s);
  const [UV, RU, QR, PQ] = [k(t.UV), k(t.RU), k(t.QR), s === 1 ? 0 : k(t.PQ)];
  return { UV, RU, QR, PQ, P2: two(PQ + QR), P1: two(PQ + QR + RU + UV) };
}

/** 두 시험의 모형. 선간 380 V(1상 220 V) 전동기 */
export const TEST = { V1: 220, r1: 0.5, r2: 0.4, x1: 1, x2: 1, g0: 0.004, b0: 1 / 30, Is: 20 };

/** 무부하시험: 정격전압, 2차 가지는 끊긴 것과 같다 */
export function noLoad(m = TEST) {
  return { V: Math.round(Math.sqrt(3) * m.V1 / 10) * 10, I: m.V1 * Math.hypot(m.g0, m.b0), P: 3 * m.V1 ** 2 * m.g0 };
}
/** 구속시험: 정격전류가 흐를 만큼 낮춘 전압. 여자 가지의 전류는 버린다 */
export function locked(m = TEST) {
  const R = m.r1 + m.r2;
  const Z = Math.hypot(R, m.x1 + m.x2);
  return { V: Math.sqrt(3) * m.Is * Z, I: m.Is, P: 3 * m.Is ** 2 * R, I0: (m.Is * Z) * Math.hypot(m.g0, m.b0) };
}

/** 점 P 의 이름을 원의 바깥쪽에 놓는 자리(화면 눈금의 방향) */
export function outward(s: number, m = DIAG): [number, number] {
  const p = point(s, m);
  const [dx, dy] = [p.x - (m.Im + m.V / m.X / 2), p.y - m.Iw];
  const d = Math.hypot(dx, dy);
  // 화면은 아래가 +y 다. 왼쪽 끝에서는 조금 들어 올려 전류 화살표를 비켜 간다
  const [ux, uy] = [dx / d, Math.min(-0.6, -dy / d)];
  const u = Math.hypot(ux, uy);
  return [(16 * ux) / u, (16 * uy) / u];
}
