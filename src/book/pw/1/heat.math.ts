/** 1-5의 셈: 발열량, 연소 공기, 열효율과 연료 소비량 */

/** 1 kWh 의 열당량 [kcal] */
export const KCAL_PER_KWH = 860;

/** 저위발열량 [kcal/kg]. high: 고위발열량, h·w: 연료 1 kg 속 수소와 수분의 질량 [kg] */
export const lowerHeat = (high: number, h: number, w: number): number => high - 600 * (9 * h + w);
/** 연료 1 kg을 태우는 이론 공기량 [Nm³]. c·h·o·s 는 연료 1 kg 속 탄소·수소·산소·황의 질량 [kg] */
export const theoryAir = (c: number, h: number, o: number, s: number): number => (22.4 / 0.21) * (c / 12 + (h - o / 8) / 4 + s / 32);
/** 배기가스의 산소 [%] 로 어림한 공기비 */
export const airRatio = (o2: number): number => 21 / (21 - o2);

/** 연료 소비량 [kg]. W [kWh], eta(0~1), H [kcal/kg] */
export const fuelUse = (W: number, eta: number, H: number): number => (KCAL_PER_KWH * W) / (eta * H);
/** 발전단 열효율. B [kg] */
export const efficiency = (W: number, B: number, H: number): number => (KCAL_PER_KWH * W) / (B * H);
/** 보일러 × 사이클 × 터빈 × 발전기 */
export const plantEta = (boiler: number, cycle: number, turbine: number, gen: number): number => boiler * cycle * turbine * gen;
/** 송전단 열효율. own: 소내용 전력이 발전 전력에서 차지하는 비 */
export const netEta = (eta: number, own: number): number => eta * (1 - own);
