import { describe, it, expect } from 'vitest';
import { expectExact } from './verifyHelpers';
import { getQuestion } from '../index';
import { questions, concepts } from '../kec';
import { specialHvHeight, specialHvSteps } from '../../visuals/math/clearance';

const fmt = (v: number) => `${Math.round(v).toLocaleString('en-US')} V`;
/** KEC 142.3.2 보호도체 최소 단면적(선도체와 같은 재질) */
const protective = (s: number) => (s <= 16 ? s : s <= 35 ? 16 : s / 2);
/** KEC 331.7 전주 매설 깊이(연약 지반이 아닌 곳, 철근콘크리트주). 전장 m, 설계하중 kN */
const poleDepth = (len: number, load: number): number => {
  const basic = len <= 15 ? len / 6 : 2.5;
  if (load <= 6.8 && len <= 16) return basic;
  if (load <= 6.8 && len <= 20) return 2.8;
  if (load > 6.8 && load <= 9.8 && len >= 14 && len <= 20) return Math.round((basic + 0.3) * 100) / 100;
  throw new Error(`범위 밖: ${len} m, ${load} kN`);
};

describe('전기설비기술기준 검산', () => {
  it('kec-q01 저압 범위 (구 기준 600 V / 750 V 와 구분)', () => {
    expectExact('kec-q01', '교류 1 kV 이하, 직류 1.5 kV 이하');
  });
  it('kec-q02 특고압 7 kV 초과', () => {
    expectExact('kec-q02', '7 kV 초과');
  });
  it('kec-q03 L2 검은색', () => {
    expectExact('kec-q03', '검은색');
  });
  it('kec-q04 TN-C = PEN 겸용', () => {
    expectExact('kec-q04', '계통 전체에서 중성선과 보호도체를 겸용(PEN)한다');
  });
  it('kec-q05 TT = 독립 접지극', () => {
    expectExact('kec-q05', '노출도전부를 전원 접지와 전기적으로 독립된 접지극에 접속한다');
  });
  it('kec-q06 저압 구리 접지도체 6 mm²', () => {
    const q = expectExact('kec-q06', '6 mm²');
    expect(q.stem).toContain('저압');
    expect(q.stem).toContain('피뢰시스템은 접속되지 않는다');
  });
  it('kec-q07 피뢰시스템 접속 구리 접지도체 16 mm²', () => {
    expectExact('kec-q07', '16 mm²');
  });
  it('kec-q08 접지극 매설 지하 0.75 m', () => {
    // 142.2: 0.75 m 는 고압 이상 설비와 변압기 중성점 접지의 접지극에 걸린다
    expect(expectExact('kec-q08', '지하 0.75 m 이상').stem).toContain('고압 이상 전기설비나 변압기 중성점 접지');
  });
  it('kec-q09 보호도체 S>35 → S/2', () => {
    expect(protective(50)).toBe(25);
    // 오답 보기가 나오는 경로
    expect(protective(35)).toBe(16); // 16: 16<S≤35 구간 값을 S=50 에 적용
    expect(expectExact('kec-q09', '25 mm²').choices).toContain(`${protective(35)} mm²`);
  });
  it('kec-q10 380 V 저압 → DC 500 V, 1.0 MΩ', () => {
    const rule = (v: number, extraLow: boolean) => (extraLow ? { dc: 250, mohm: 0.5 } : v <= 500 ? { dc: 500, mohm: 1.0 } : { dc: 1000, mohm: 1.0 });
    expect(rule(380, false)).toEqual({ dc: 500, mohm: 1.0 });
    expect(rule(380, true)).toEqual({ dc: 250, mohm: 0.5 });
    expect(rule(600, false)).toEqual({ dc: 1000, mohm: 1.0 });
    expectExact('kec-q10', 'DC 500 V 측정, 1.0 MΩ 이상');
  });
  it('kec-q11 7 kV 이하 1.5배', () => {
    expect(fmt(6900 * 1.5)).toBe('10,350 V');
    expect(fmt(6900 * 1.25)).toBe('8,625 V');
    expect(fmt(6900 * 1.1)).toBe('7,590 V');
    expect(fmt(6900 * 0.92)).toBe('6,348 V');
    expectExact('kec-q11', '10,350 V');
  });
  it('kec-q12 다중접지 0.92배', () => {
    expect(fmt(22900 * 0.92)).toBe('21,068 V');
    expect(fmt(22900 * 1.25)).toBe('28,625 V');
    expect(fmt(22900 * 1.1)).toBe('25,190 V');
    expect(fmt(22900 * 1.5)).toBe('34,350 V');
    expectExact('kec-q12', '21,068 V');
  });
  it('kec-q13 저압 도로 횡단 6 m', () => {
    expectExact('kec-q13', '지표상 6 m 이상');
  });
  it('kec-q14 160 kV 초과 가산', () => {
    expect(specialHvSteps(345)).toBe(19); // (345-160)/10 = 18.5 → 올림 19단
    expect(6 + 19 * 0.12).toBeCloseTo(8.28, 9);
    expect(specialHvHeight(345)).toBeCloseTo(8.28, 9);
    expect(6 + 18 * 0.12).toBeCloseTo(8.16, 9); // 18단(내림)
    expect(specialHvHeight(345, true)).toBeCloseTo(7.28, 9); // 산지 기준 5 m
    expect(6 + 20 * 0.12).toBeCloseTo(8.4, 9); // 20단(한 단 더)
    expectExact('kec-q14', '8.28 m');
  });
  it('kec-q15 직접매설 중량물 1.0 m', () => {
    expectExact('kec-q15', '1.0 m 이상');
  });
  it('kec-q16 지지선 안전율 2.5, 4.31 kN', () => {
    expectExact('kec-q16', '2.5 이상, 4.31 kN');
  });
  it('kec-q17 전장 12 m, 6.8 kN 이하 → L/6', () => {
    expect(poleDepth(12, 6.8)).toBe(2);
    expect(poleDepth(15, 6.8)).toBe(2.5);
    expect(poleDepth(16, 6.8)).toBe(2.5);
    expect(poleDepth(18, 6.8)).toBe(2.8);
    expect(poleDepth(14, 9.8)).toBeCloseTo(14 / 6 + 0.3, 2);
    expect(poleDepth(18, 9.8)).toBe(2.8);
    const q = expectExact('kec-q17', '2.0 m 이상');
    expect(q.stem).toContain('설계하중 6.8 kN 이하인 철근콘크리트주');
    // 2.8 m 보기는 다른 조건(16 m 초과 20 m 이하)의 값이고, 함정 설명이 그 조건을 말한다
    expect(q.choices).toContain(`${poleDepth(18, 6.8)} m 이상`);
    expect(q.steps.at(-1)!.text).toContain('2.8 m 는 전장 16 m 초과 20 m 이하 철근콘크리트주(설계하중 6.8 kN 이하)의 값');
  });
  it('도해: 문제가 정한 값은 visual.props 에 있다', () => {
    expect(getQuestion('kec-q04')!.visual).toEqual({ type: 'grounding', props: { system: 'TN-C' } });
    expect(getQuestion('kec-q05')!.visual).toEqual({ type: 'grounding', props: { system: 'TT' } });
    expect(getQuestion('kec-q08')!.visual).toEqual({ type: 'grounding', props: { system: 'TT', showDepth: true } });
    expect(getQuestion('kec-q13')!.visual).toEqual({ type: 'clearance', props: { mode: 'overhead' } });
    expect(getQuestion('kec-q14')!.visual).toEqual({ type: 'clearance', props: { mode: 'special', kv: 345, mountain: false } });
    expect(getQuestion('kec-q15')!.visual).toEqual({ type: 'clearance', props: { mode: 'underground' } });
    expect(getQuestion('kec-q09')!.visual).toEqual({ type: 'peSize', props: { s: 50 } });
    expect(getQuestion('kec-q11')!.visual).toEqual({ type: 'testVoltage', props: { kv: 6.9, grounding: 'none' } });
    expect(getQuestion('kec-q12')!.visual).toEqual({ type: 'testVoltage', props: { kv: 22.9, grounding: 'multi' } });
    expect(getQuestion('kec-q17')!.visual).toEqual({ type: 'poleDepth', props: { len: 12 } });
  });
  it('모든 개념에 조항(ref)이 있다', () => {
    expect(concepts).toHaveLength(7);
    for (const c of concepts) expect(c.ref, c.id).toBeTruthy();
  });
  it('개수와 정답 위치', () => {
    expect(questions).toHaveLength(17);
    const cnt = [0, 0, 0, 0];
    questions.forEach((q) => cnt[q.answer]++);
    expect(Math.max(...cnt)).toBeLessThanOrEqual(8);
    const seq = questions.map((q) => q.answer);
    // 어떤 연속 6문항 창도 주기 2·3·4 로 반복되지 않는다
    for (let i = 0; i + 6 <= seq.length; i++) {
      for (const p of [2, 3, 4]) {
        const w = seq.slice(i, i + 6);
        expect(w.every((v, j) => j < p || v === w[j - p]), `q${i + 1}부터 주기 ${p}`).toBe(false);
      }
    }
    // 개념별 첫 문항 정답 위치가 한 값에 몰리지 않는다
    const starts = concepts.map((c) => questions.find((q) => q.conceptIds[0] === c.id)!.answer);
    expect(Math.max(...[0, 1, 2, 3].map((k) => starts.filter((v) => v === k).length))).toBeLessThanOrEqual(2);
  });
});

describe('리뷰 반영: 조건·단서', () => {
  const concept = (id: string) => concepts.find((c) => c.id === id)!;
  const table = (id: string, title: string) => concept(id).tables!.find((t) => t.title.startsWith(title))!;
  const step = (id: string, i: number) => getQuestion(id)!.steps[i];
  const all = () => JSON.stringify([concepts, questions]);

  it('"없는 값" 식의 단정을 쓰지 않는다', () => {
    expect(all()).not.toMatch(/없는 값|규정이 없다|규정에 없는|없는 숫자/);
  });
  it('절연내력 배수 순서와 최저값', () => {
    expect(concept('kec-insulation').summary.join(' ')).toMatch(/1\.25배 → .*1\.1배 → .*0\.92배 → .*0\.72배 → .*0\.64배/);
    const mins = table('kec-insulation', '전로의 절연내력').rows.map((r) => /최저 ([\d.]+ k?V)/.exec(r[1])?.[1] ?? null);
    expect(mins).toEqual([null, null, '10.5 kV', null, '75 kV', null, null]);
    expect(concept('kec-insulation').traps.join(' ')).toContain('최저 시험전압 500 V 는 회전기, 변압기 권선, 기구 등의 전로');
    expect(concept('kec-insulation').summary.join(' ')).toContain('저항성분의 누설전류를 1 mA 이하');
  });
  it('특고압 높이 표는 장소 × 전압', () => {
    const t = table('kec-overhead', '특고압');
    expect(t.headers).toEqual(['장소', '35 kV 이하', '35 kV 초과 160 kV 이하', '160 kV 초과']);
    expect(t.rows.map((r) => r.slice(1, 3))).toEqual([
      ['5 m', '6 m'], ['5 m', '5 m'], ['6 m', '6 m'], ['6.5 m', '6.5 m'], ['4 m(특고압 절연전선·케이블)', '5 m(케이블)'],
    ]);
  });
  it('지지선·접지도체·격벽·계통 ref', () => {
    expect(JSON.stringify(concept('kec-support'))).toContain('교통에 지장이 없으면 4.5 m');
    expect(table('kec-earthing-conductor', '접지도체의 최소 단면적').rows).toEqual([
      ['저압', '6 mm²', '50 mm²'], ['고압 이상', '16 mm²', '50 mm²'], ['피뢰시스템이 접속되는 경우', '16 mm²', '50 mm²'],
    ]);
    expect(table('kec-earthing-conductor', '접지도체의 굵기').rows.map((r) => r[1])).toEqual(['6 mm² 이상', '16 mm² 이상', '6 mm² 이상']);
    expect(concept('kec-underground').summary.join(' ')).toContain('내화성 격벽을 설치하거나');
    expect(concept('kec-earthing-system').ref).toBe('KEC 203.1~203.4');
  });
  it('현행 용어를 쓰고 옛 용어는 풀이로만 남긴다 (2023년 10월 개정)', () => {
    const gloss = /옛 용어 (지선|이격거리)|옛 표기 (흑색|청색)|흑색\(검은색\)|청색\(파란색\)/g;
    expect(all().match(gloss)).toHaveLength(9);
    expect(all().replace(gloss, '')).not.toMatch(/(?<!지)지선|이격|흑색|청색/);
  });
  it('현행 조문으로 바꾼 표와 문장', () => {
    const rows = (id: string, title: string) => table(id, title).rows.map((r) => r.join(' | '));
    expect(rows('kec-earthing-system', '접지계통 비교').at(-1)).toBe('IT | 비접지 또는 임피던스 접지 | 단독 또는 일괄로 PE 에 접속해 접지 | 중성선은 둘 수도, 두지 않을 수도 있다');
    expect(rows('kec-insulation', '저압 전로의 절연저항')).toEqual(['SELV·PELV | DC 250 V | 0.5 MΩ 이상', 'FELV를 포함한 500 V 이하 | DC 500 V | 1.0 MΩ 이상', '500 V 초과 | DC 1,000 V | 1.0 MΩ 이상']);
    expect(rows('kec-insulation', '전로의 절연내력').map((r) => /× ([\d.]+)/.exec(r)![1])).toEqual(['1.5', '0.92', '1.25', '1.25', '1.1', '0.72', '0.64']);
    expect(rows('kec-support', '안전율')).toContain('지지선 | 안전율 2.5 이상(목주·A종주에 의무로 두는 것은 1.5), 허용 인장하중 최저 4.31 kN');
    const earthing = concept('kec-earthing-conductor').summary.join(' ');
    expect(earthing).toContain('고압 이상 전기설비와 변압기 중성점 접지에 쓰는 접지극은 지하 0.75 m 이상');
    expect(earthing).toContain('알루미늄은 접지도체로 쓰지 못한다');
  });
  it('문항 조건과 함정 설명', () => {
    expect(getQuestion('kec-q13')!.stem).toContain('교통이 번잡한 일반 도로');
    expect(getQuestion('kec-q14')!.stem).toContain('일반 장소(산지·철도 횡단이 아닌 곳)');
    expect(step('kec-q04', 2).highlight).toEqual({ system: 'IT', focus: ['sourceEarth'] });
    expect(step('kec-q13', 0).highlight).toEqual({ focus: ['road', 'rail', 'bridge', 'other'] });
    expect(step('kec-q13', 1).highlight).toEqual({ focus: ['road'] });
    expect(step('kec-q06', 1).text).toContain('4 mm²');
    expect(step('kec-q07', 1).text).toContain('보호본딩도체');
    expect(step('kec-q08', 1).text).toContain('0.3 m 이상 깊이');
    expect(step('kec-q15', 1).text).toContain('직접매설식과 관로식은 모두');
  });
});
