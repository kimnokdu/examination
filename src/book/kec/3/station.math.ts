/** 3-6: 발전기·변압기·조상설비의 보호장치(KEC 351.3~351.5), 수소의 순도(351.9, 351.10) */

export type Device = 'gen' | 'tr' | 'bank' | 'comp';
/** trip 자동차단, either 자동차단 또는 경보, warn 경보, one 두 가지 가운데 하나가 동작해 차단, or 조문이 "또는"으로 붙인 것, none 이 조항이 정하지 않음 */
export type Verdict = 'trip' | 'either' | 'warn' | 'one' | 'or' | 'none';
export interface Row { name: string; when: string; verdict: Verdict }

/** 막대가 멈추는 용량 [kVA]. 경계의 바로 아래와 경계를 함께 둔다 */
export const CAPACITIES: Record<Device, readonly number[]> = {
  gen: [99, 100, 499, 500, 1999, 2000, 9999, 10000],
  tr: [4999, 5000, 9999, 10000],
  bank: [500, 501, 14999, 15000],
  comp: [14999, 15000],
};

export function protection(device: Device, kva: number): Row[] {
  const from = (limit: number): Verdict => (kva >= limit ? 'trip' : 'none');
  if (device === 'gen') return [
    { name: '과전류, 과전압', when: '용량 조건 없음', verdict: 'trip' },
    { name: '수차 제어 유압·전압 저하', when: '500 kVA 이상', verdict: from(500) },
    { name: '풍차 제어 압력·전압 저하', when: '100 kVA 이상', verdict: from(100) },
    { name: '수차 스러스트 베어링 과열', when: '2,000 kVA 이상', verdict: from(2000) },
    { name: '발전기 내부 고장', when: '10,000 kVA 이상', verdict: from(10000) },
  ];
  if (device === 'tr') return [
    kva >= 10000 ? { name: '특고압 변압기 내부 고장', when: '10,000 kVA 이상', verdict: 'trip' }
      : kva >= 5000 ? { name: '특고압 변압기 내부 고장', when: '5,000 kVA 이상 10,000 kVA 미만', verdict: 'either' }
        : { name: '특고압 변압기 내부 고장', when: '5,000 kVA 미만', verdict: 'none' },
    { name: '냉각장치 고장, 온도 상승', when: '타냉식(용량 구분 없음)', verdict: 'warn' },
  ];
  if (device === 'bank') {
    const big = kva >= 15000;
    const mid = kva > 500 && !big;
    const v: Verdict = big ? 'trip' : mid ? 'one' : 'none';
    return [
      { name: '내부 고장', when: '500 kVA 초과', verdict: v },
      { name: '과전류', when: '500 kVA 초과', verdict: v },
      { name: '과전압', when: '15,000 kVA 이상', verdict: big ? 'or' : 'none' },
    ];
  }
  return [{ name: '조상기 내부 고장', when: '15,000 kVA 이상', verdict: from(15000) }];
}

export type Site = 'gen' | 'sub';
/** 막대의 처음과 끝에서의 수소 순도 [%]. 그림이 고른 값이다 */
export const PURITY = { from: 99, to: 80 };
export const purity = (q: number) => Math.round((PURITY.from + (PURITY.to - PURITY.from) * q) * 10) / 10;
/** 순도 p [%]에서 하는 일. 85 % 이하 경보(351.10), 상주 감시를 하지 않는 변전소의 조상기는 90 % 이하 경보, 85 % 이하 자동차단(351.9) */
export function hydrogen(site: Site, p: number): { alarm: boolean; trip: boolean } {
  return site === 'gen' ? { alarm: p <= 85, trip: false } : { alarm: p <= 90, trip: p <= 85 };
}

export type Place = 'gen' | 'sub' | 'comp';
/** 둘째 갈래: 발전소는 증기터빈 정격출력, 변전소는 전기철도용인지, 조상기는 계통에 비해 용량이 작은지 */
export type Case = 'a' | 'b' | 'c';
export interface Meter { at: string; what: string; state: 'need' | 'free' | 'none' }

/** 발전소·변전소·조상기에 시설해야 하는 계측장치(KEC 351.6). free 는 시설하지 않을 수 있는 것, none 은 해당이 없는 것 */
export function meters(place: Place, which: Case): Meter[] {
  const need = (at: string, what: string): Meter => ({ at, what, state: 'need' });
  const power = '전압·전류 또는 전력';
  if (place === 'gen') return [
    need('발전기', power),
    need('발전기', '베어링·고정자 온도'),
    which === 'a' ? { at: '증기터빈 발전기', what: '진동 진폭: 해당 없음', state: 'none' } : need('증기터빈 발전기', which === 'b' ? '진동 진폭' : '진동 진폭을 자동 기록'),
    need('주요 변압기', power),
    need('특고압용 변압기', '온도'),
    need('동기발전기', '동기검정장치'),
  ];
  if (place === 'sub') return [
    which === 'b' ? { at: '주요 변압기', what: '전압은 생략 가능', state: 'free' } : need('주요 변압기', '전압'),
    need('주요 변압기', '전류 또는 전력'),
    need('특고압용 변압기', '온도'),
  ];
  return [
    need('조상기', power),
    need('조상기', '베어링·고정자 온도'),
    which === 'b' ? { at: '조상기', what: '동기검정장치: 생략 가능', state: 'free' } : need('조상기', '동기검정장치'),
  ];
}
