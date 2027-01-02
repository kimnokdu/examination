/** 8-6 하전입자의 운동과 방전. 좌표는 화면의 (x 오른쪽, y 위, z 앞). 자속밀도는 +z(보는 사람 쪽) */
import type { Vec } from '../5/current.math';

export const QE = 1.602e-19;
export const ME = 9.109e-31;

/** 전압 V 로 가속한 전자의 속도(느릴 때의 식) */
export const speed = (volt: number) => Math.sqrt((2 * QE * volt) / ME);
/** 상대론으로 셈한 속도 */
export const speedExact = (volt: number) => 3e8 * Math.sqrt(1 - 1 / (1 + (QE * volt) / (ME * 9e16)) ** 2);
export const radius = (v: number, B: number, deg = 90) => (ME * v * Math.sin((deg * Math.PI) / 180)) / (QE * B);
export const period = (B: number) => (2 * Math.PI * ME) / (QE * B);

/** 그림의 눈금: 빠르기 1 인 입자의 원의 반지름 */
export const R0 = 0.65;
/** 그림에 담는 바퀴 수 */
export const TURNS = 2;
/**
 * 원점에서 +x 쪽으로 들어온 입자. q 는 −1(전자)이나 +1, v 는 처음 전자의 빠르기의 몇 배, deg 는 자계와의 각.
 * tau 는 각속도 × 시간(라디안)이라 빠르기와 관계없이 2π 가 한 바퀴다. v, force 는 d/dtau 로 잰 값(질량 1, eB/m = 1)
 */
export function orbit(tau: number, q: 1 | -1, v: number, deg: number): { at: Vec; vel: Vec; force: Vec } {
  const a = (deg * Math.PI) / 180;
  const [u, w] = [R0 * v * Math.sin(a), R0 * v * (Math.abs(deg - 90) < 1e-9 ? 0 : Math.cos(a))];
  return {
    at: [u * Math.sin(tau), -q * u * (1 - Math.cos(tau)), w * (tau - TURNS * Math.PI)],
    vel: [u * Math.cos(tau), -q * u * Math.sin(tau), w],
    force: [-u * Math.sin(tau), -q * u * Math.cos(tau), 0],
  };
}

/** 공기의 파셴 곡선에서 가장 낮은 전압(V)과 그때의 pd(kPa·mm). 책마다 다른 대략의 값 */
export const V_MIN = 330;
export const PD_MIN = 0.76;
/** 타운젠드의 생각에서 얻는 모양. x = pd/(가장 낮은 곳의 pd) 일 때 V/V_min = x/(1 + ln x) */
const townsend = (x: number) => (V_MIN * x) / (1 + Math.log(x));
/** 평등 전계 공기의 실험 어림식 V = 24.22X + 6.08√X [kV]. X 는 1기압(101.325 kPa)에서의 간격 cm */
export const airFit = (pd: number) => {
  const X = pd / 1013.25;
  return 1000 * (24.22 * X + 6.08 * Math.sqrt(X));
};
/** 이 pd(kPa·mm)부터 오른쪽은 실험 어림식을 그대로 쓴다 */
export const PD_FIT = 6.4;
/**
 * 방전개시전압(V). 골짜기의 왼쪽은 타운젠드의 모양, PD_FIT 의 오른쪽은 실험 어림식, 그 사이는 두 로그 눈금에서
 * 값과 기울기가 이어지는 3차식이다. 왼쪽 끝은 값이 치솟아 어림이 되지 않는다(null)
 */
export function breakdown(pd: number): number | null {
  const x = pd / PD_MIN;
  if (x < 0.38) return null;
  if (pd <= PD_MIN) return townsend(x);
  if (pd >= PD_FIT) return airFit(pd);
  const span = Math.log(PD_FIT / PD_MIN);
  const s = Math.log(pd / PD_MIN) / span;
  const X = PD_FIT / 1013.25;
  // 이음점에서의 기울기 d ln V / d ln pd. 골짜기의 기울기는 0 이다
  const slope = (24.22 * X + 3.04 * Math.sqrt(X)) / (24.22 * X + 6.08 * Math.sqrt(X));
  const [y0, y1] = [Math.log(V_MIN), Math.log(airFit(PD_FIT))];
  return Math.exp(y0 + (y1 - y0) * s * s * (3 - 2 * s) + slope * span * s * s * (s - 1));
}
