import { describe, expect, it } from 'vitest';
import { CAPACITIES, hydrogen, meters, protection, purity, type Device } from './station.math';

const verdicts = (d: Device, kva: number) => protection(d, kva).map((r) => r.verdict);

describe('보호장치(KEC 351.3~351.5)', () => {
  it('발전기: 용량이 오를수록 자동차단이 늘고, 경계는 "이상"이다', () => {
    expect(verdicts('gen', 99)).toEqual(['trip', 'none', 'none', 'none', 'none']);
    expect(verdicts('gen', 100)).toEqual(['trip', 'none', 'trip', 'none', 'none']);
    expect(verdicts('gen', 500)).toEqual(['trip', 'trip', 'trip', 'none', 'none']);
    expect(verdicts('gen', 1999)[3]).toBe('none');
    expect(verdicts('gen', 2000)[3]).toBe('trip');
    expect(verdicts('gen', 9999)[4]).toBe('none');
    expect(verdicts('gen', 10000)[4]).toBe('trip');
  });
  it('특고압 변압기: 5,000 이상 10,000 미만은 차단 또는 경보, 10,000 이상은 차단', () => {
    expect(verdicts('tr', 4999)).toEqual(['none', 'none', 'warn']);
    expect(verdicts('tr', 5000)).toEqual(['either', 'none', 'warn']);
    expect(verdicts('tr', 9999)).toEqual(['either', 'none', 'warn']);
    expect(verdicts('tr', 10000)).toEqual(['none', 'trip', 'warn']);
  });
  it('커패시터·분로리액터: 500 은 "초과"라 빠지고 15,000 은 "이상"이라 든다', () => {
    expect(verdicts('bank', 500)).toEqual(['none', 'none', 'none']);
    expect(verdicts('bank', 501)).toEqual(['one', 'one', 'none']);
    expect(verdicts('bank', 14999)).toEqual(['one', 'one', 'none']);
    expect(verdicts('bank', 15000)).toEqual(['trip', 'trip', 'trip']);
  });
  it('조상기: 15,000 kVA 이상', () => {
    expect(verdicts('comp', 14999)).toEqual(['none']);
    expect(verdicts('comp', 15000)).toEqual(['trip']);
  });
  it('막대의 값은 커지는 차례다', () => {
    for (const list of Object.values(CAPACITIES)) expect([...list].sort((a, b) => a - b)).toEqual(list);
  });
});

describe('수소의 순도(351.9, 351.10)', () => {
  it('"이하"는 그 값을 포함한다', () => {
    expect(hydrogen('gen', 85.1)).toEqual({ alarm: false, trip: false });
    expect(hydrogen('gen', 85)).toEqual({ alarm: true, trip: false });
    expect(hydrogen('sub', 90.1)).toEqual({ alarm: false, trip: false });
    expect(hydrogen('sub', 90)).toEqual({ alarm: true, trip: false });
    expect(hydrogen('sub', 85)).toEqual({ alarm: true, trip: true });
  });
  it('막대의 양 끝', () => {
    expect([purity(0), purity(1)]).toEqual([99, 80]);
  });
});

describe('계측장치(KEC 351.6)', () => {
  it('증기터빈 발전기의 진동은 10,000 kW 초과부터, 400,000 kW 이상은 자동 기록', () => {
    expect(meters('gen', 'a')[2].state).toBe('none');
    expect(meters('gen', 'b')[2]).toMatchObject({ what: '진동 진폭', state: 'need' });
    expect(meters('gen', 'c')[2].what).toContain('자동 기록');
  });
  it('전기철도용 변전소는 주요 변압기의 전압만 생략할 수 있다', () => {
    expect(meters('sub', 'b').map((m) => m.state)).toEqual(['free', 'need', 'need']);
    expect(meters('sub', 'a').every((m) => m.state === 'need')).toBe(true);
  });
  it('용량이 계통에 비해 현저히 적은 조상기는 동기검정장치만 생략할 수 있다', () => {
    expect(meters('comp', 'b').map((m) => m.state)).toEqual(['need', 'need', 'free']);
  });
});
