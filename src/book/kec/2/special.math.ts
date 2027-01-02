/** 특수설비(KEC 241, 242)의 값 */

export type Source = 'fence' | 'bath' | 'ride' | 'weld' | 'signal' | 'cathodic';
/** 전원장치(변압기)를 사이에 둔 앞(1차)과 뒤(2차)의 전압 제한. null 은 그 쪽에 수치를 정하지 않은 것 */
export const SOURCES: Record<Source, { name: string; before: string | null; after: string | null; unit: string; clause: string }> = {
  fence: { name: '전기울타리', before: '250 V 이하', after: null, unit: '전원장치', clause: '241.1.2' },
  bath: { name: '전기욕기', before: null, after: '10 V 이하', unit: '전원장치의 변압기', clause: '241.2.1' },
  ride: { name: '놀이용 전차', before: '400 V 이하', after: '직류 60 V, 교류 40 V 이하', unit: '절연변압기', clause: '241.8' },
  weld: { name: '아크용접기', before: '대지전압 300 V 이하', after: null, unit: '절연변압기', clause: '241.10' },
  signal: { name: '소세력 회로', before: '대지전압 300 V 이하', after: '60 V 이하', unit: '절연변압기', clause: '241.14' },
  cathodic: { name: '전기부식방지', before: '저압', after: '직류 60 V 이하', unit: '전원장치', clause: '241.16' },
};

export type Hazard = 'dustX' | 'dust' | 'gas' | 'goods' | 'powder';
export type Wiring = 'pvc' | 'metal' | 'cable';
/** 위험장소의 저압 옥내배선으로 할 수 있는 공사(242.2~242.5) */
export const ALLOWED: Record<Hazard, Record<Wiring, boolean>> = {
  dustX: { pvc: false, metal: true, cable: true },
  dust: { pvc: true, metal: true, cable: true },
  gas: { pvc: false, metal: true, cable: true },
  goods: { pvc: true, metal: true, cable: true },
  powder: { pvc: false, metal: true, cable: true },
};
/** 케이블공사에서 캡타이어케이블을 빼는 곳(242.2.1의 가와 그 준용) */
export const NO_CABTYRE: Record<Hazard, boolean> = { dustX: true, dust: false, gas: true, goods: false, powder: true };

/** 의료 IT 계통(242.10.3) */
export const MEDICAL = { alarm: 50, volt: 250, kVA: 10, mA: 30, sec: 0.03, patient: 1.5, area: 50 };
/** 절연저항[kΩ]이 50 까지 줄면 경보한다 */
export const alarmed = (kilo: number) => kilo <= MEDICAL.alarm;

/** 전기울타리(241.1): 전원 전압 V, 전선 지름 mm, 전선과 기둥 mm, 시설물·수목 m, 접지 간격 m, 위험표시판 mm */
export const FENCE = { volt: 250, dia: 2, post: 25, near: 0.3, earth: 2, sign: [100, 200] as const, letter: 25 };
