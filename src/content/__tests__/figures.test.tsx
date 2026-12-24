import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { allConcepts, allQuestions, questionVisual } from '..';
import { visualRegistry } from '../../visuals/registry';
import { Visual } from '../../visuals/Visual';
import type { VisualSpec, VisualType } from '../types';

/** 07-figures 에서 만든 도해. 이 도해를 쓰는 문항은 모든 단계에 강조가 있어야 한다. */
const NEW_TYPES: ReadonlySet<VisualType> = new Set<VisualType>([
  'refraction', 'currentLoop', 'coupledCoils', 'skinDepth', 'waveMedium', 'displacementCurrent', 'planeWave',
  'maxPower', 'twoWattmeter', 'sequenceNetwork', 'feedback', 'polePlane',
  'conductorSpacing', 'lineDrop', 'powerAngle', 'lossBars', 'demandCurve', 'arrester', 'differentialRelay', 'hydro',
  'windingPaths', 'torqueSpeed', 'speedLoad', 'syncPoles', 'shortCircuitRatio', 'openDelta', 'inductionPower', 'converterMap',
  'lineCharge', 'chargedSphere', 'capacitorEnergy', 'bundledConductor', 'petersenCoil', 'saturationCurve', 'voltageRegulation', 'maxEfficiency', 'parallelBank',
  'voltageClass', 'wireColors', 'conductorSize', 'peSize', 'insulationTest', 'testVoltage', 'guyWire', 'poleDepth',
]);
const html = (...args: Parameters<typeof Visual>) => renderToStaticMarkup(<Visual {...args[0]} />);

describe('해설 단계와 도해', () => {
  it('강조가 적힌 단계는 그림이 실제로 바뀐다', () => {
    const still: string[] = [];
    for (const q of allQuestions) {
      const spec = questionVisual(q);
      if (!spec) continue;
      const base = html({ spec });
      q.steps.forEach((s, i) => { if (s.highlight && html({ spec, override: s.highlight }) === base) still.push(`${q.id} 단계 ${i + 1}`); });
    }
    expect(still).toEqual([]);
  });

  it('강조 키 하나하나가 그림을 바꾼다', () => {
    const dead: string[] = [];
    for (const q of allQuestions) {
      if (!q.visual || !NEW_TYPES.has(q.visual.type)) continue;
      q.steps.forEach((s, i) => {
        const { focus = [], ...rest } = (s.highlight ?? {}) as { focus?: string[] };
        const plain = html({ spec: q.visual!, override: { ...rest, focus: [] } });
        for (const k of focus) if (html({ spec: q.visual!, override: { ...rest, focus: [k] } }) === plain) dead.push(`${q.id} 단계 ${i + 1}: ${k}`);
      });
    }
    expect(dead).toEqual([]);
  });

  it('기술기준 도해에 적힌 값은 카드의 값과 같다', () => {
    const words = (spec: VisualSpec, part = /<svg[\s\S]*<\/svg>/) => part.exec(html({ spec }))![0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const has = (spec: VisualSpec, ...list: string[]) => { for (const w of list) expect(words(spec)).toContain(w); };
    has({ type: 'wireColors' }, 'L1 갈색', 'L2 검은색', 'L3 회색', 'N 파란색', 'PE 녹색-노란색');
    has({ type: 'conductorSize' }, '구리 6 mm² 저압', '구리 16 mm² 고압 이상', '철 50 mm² 모든 경우');
    has({ type: 'insulationTest' }, 'SELV·PELV DC 250 V 0.5 MΩ', '500 V 이하 DC 500 V 1.0 MΩ', '500 V 초과 DC 1,000 V 1.0 MΩ');
    has({ type: 'guyWire' }, '지지선 안전율 2.5 이상 인장하중 4.31 kN 이상', '소선 3가닥 이상 지름 2.6 mm 이상', '기초 안전율 2 이상', '경동선 안전율 2.2 이상', '5 m 이상', '부득이하고 교통에 지장이 없으면 4.5 m');
    has({ type: 'poleDepth', props: { len: 18 } }, '매설 2.8 m');
    const caption = (spec: VisualSpec) => words(spec, /<figcaption[\s\S]*<\/figcaption>/);
    expect(caption({ type: 'testVoltage' })).toContain('× 1.5 = 10.35 kV 를 10분간');
    expect(caption({ type: 'poleDepth', props: { len: 18 } })).toContain('→ 2.8 m 이상');
    has({ type: 'grounding', props: { system: 'TT', showDepth: true } }, '지하 0.75 m 이상');
  });

  it('새 도해를 쓰는 문항은 모든 단계에 강조가 있다', () => {
    const missing = allQuestions
      .filter((q) => q.visual && NEW_TYPES.has(q.visual.type))
      .flatMap((q) => q.steps.flatMap((s, i) => (s.highlight ? [] : [`${q.id} 단계 ${i + 1}`])));
    expect(missing).toEqual([]);
  });
});

describe('모든 개념과 문항에 그림이 있다', () => {
  it('개념마다 그림이 있고, 여러 장이면 버튼 이름이 모두 있고 서로 다르다', () => {
    for (const c of allConcepts) {
      expect(c.visual, c.id).toBeDefined();
      if (!c.moreVisuals) continue;
      const labels = [c.visualLabel, ...c.moreVisuals.map((v) => v.label)];
      expect(labels.every(Boolean), c.id).toBe(true);
      expect(new Set(labels).size, c.id).toBe(labels.length);
    }
  });

  it('문항마다 그림이 있고, 적어도 한 단계에서 그림이 바뀐다', () => {
    const still = allQuestions.filter((q) => {
      const spec = questionVisual(q);
      if (!spec) return true;
      const base = html({ spec });
      return !q.steps.some((s) => s.highlight && html({ spec, override: s.highlight }) !== base);
    });
    expect(still.map((q) => q.id)).toEqual([]);
  });

  it('도해는 모두 어딘가에서 쓰인다', () => {
    const used = new Set([...allConcepts.flatMap((c) => [c.visual, ...(c.moreVisuals ?? []).map((v) => v.spec)]), ...allQuestions.map(questionVisual)].map((v) => v?.type));
    expect(Object.keys(visualRegistry).filter((t) => !used.has(t as VisualType))).toEqual([]);
  });
});
