/**
 * 2-4절의 셈. 전압과 전류는 정격을 1, 계자전류는 무부하 정격전압을 내는 I_f0 를 1 로 잡는다.
 */
/** 공극선의 기울기(포화가 없을 때). 포화율 0.2 가 되게 고른 모형값 */
export const GAP = 1.2;
const KNEE = GAP / (GAP ** 4 - 1) ** 0.25;
/** 무부하포화곡선(모형): 처음에는 공극선을 따라가고 openCircuit(1) = 1 */
export const openCircuit = (i: number) => (GAP * i) / (1 + ((GAP * i) / KNEE) ** 4) ** 0.25;
/** 3상 단락곡선: 원점을 지나는 직선. K: 단락비 */
export const shortCircuit = (i: number, K: number) => K * i;
/** 정격 단락전류를 내는 계자전류 I_fs */
export const ratedShortField = (K: number) => 1 / K;
/** 같은 계자전류에서의 동기임피던스 [pu] */
export const impedanceAt = (i: number, K: number) => (i > 0 ? openCircuit(i) / shortCircuit(i, K) : GAP / K);
/** 포화율 = bc ÷ ab: 정격전압을 내는 데 곡선이 공극선보다 더 쓰는 계자전류의 비 */
export const saturationFactor = () => (1 - 1 / GAP) / (1 / GAP);

/** 돌발단락. 리액턴스는 [pu], 무부하 정격전압에서 단락한다. 전류는 실효값이 정격전류의 몇 배인지다 */
export interface Fault { xl: number; xa: number }
/** 반작용이 나타나는 빠르기(주기). 실제보다 빠르게 정한 모형값 */
export const TAU_CYCLES = 2.5;
export const firstCurrent = (f: Fault) => 1 / f.xl;
export const steadyCurrent = (f: Fault) => 1 / (f.xl + f.xa);
/** 단락한 뒤 n 주기에서의 전류 크기(포락선) */
export const envelope = (n: number, f: Fault) => steadyCurrent(f) + (firstCurrent(f) - steadyCurrent(f)) * Math.exp(-n / TAU_CYCLES);
/** 그림에서 단락하는 때(주기) */
export const SHORT_AT = 1;
/** 그림의 순시 전류(정격전류의 최댓값이 1). 직류분은 뺐다 */
export const shortWave = (t: number, f: Fault) => (t < SHORT_AT ? 0 : envelope(t - SHORT_AT, f) * Math.sin(2 * Math.PI * (t - SHORT_AT)));
/** 지금 전류를 막고 있는 리액턴스 [pu] */
export const actingReactance = (n: number, f: Fault) => 1 / envelope(n, f);
