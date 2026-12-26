import { G_AC, type Count } from './corona.math';

/** 3D 그림의 눈금. 소도체 간격 40 cm 를 2 로 그리고, 전선은 알아보게 실제(1.5 cm)보다 굵게 그린다 */
export const SCALE = 0.05;
export const DRAW_R = 0.2;
export const LENGTH = 3;
/** 전계 1 kV/cm 의 화살표 길이, 한 가닥 둘레의 화살표 수 */
export const ARROW_K = 0.036;
export const SPOKES = 16;
/** 연선(m0 = 0.85), 비 오는 날 m1 = 0.8 */
export const M0 = 0.85;
export const RAIN = 0.8;

export interface FieldParams { n: Count; kv: number; rain: boolean }

export const phaseVolt = (kv: number) => kv / Math.sqrt(3);
/** 코로나가 시작되는 겉면 전계 [kV/cm] (표준 공기) */
export const limitOf = (rain: boolean) => G_AC * M0 * (rain ? RAIN : 1);
