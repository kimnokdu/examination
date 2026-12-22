import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { allQuestions } from '..';
import { Visual } from '../../visuals/Visual';
import type { VisualType } from '../types';

/** 07-figures 에서 만든 도해. 이 도해를 쓰는 문항은 모든 단계에 강조가 있어야 한다. */
const NEW_TYPES: ReadonlySet<VisualType> = new Set<VisualType>([
  'refraction', 'currentLoop', 'coupledCoils', 'skinDepth', 'waveMedium', 'displacementCurrent', 'planeWave',
  'maxPower', 'twoWattmeter', 'sequenceNetwork', 'feedback', 'polePlane',
  'conductorSpacing', 'lineDrop', 'powerAngle', 'lossBars', 'demandCurve', 'arrester', 'differentialRelay', 'hydro',
  'windingPaths', 'torqueSpeed', 'speedLoad', 'syncPoles', 'shortCircuitRatio', 'openDelta', 'inductionPower', 'converterMap',
  'voltageClass', 'wireColors', 'conductorSize', 'peSize', 'insulationTest', 'testVoltage', 'guyWire', 'poleDepth',
]);
const html = (...args: Parameters<typeof Visual>) => renderToStaticMarkup(<Visual {...args[0]} />);

describe('해설 단계와 도해', () => {
  it('강조가 적힌 단계는 그림이 실제로 바뀐다', () => {
    const still: string[] = [];
    for (const q of allQuestions) {
      if (!q.visual) continue;
      const base = html({ spec: q.visual });
      q.steps.forEach((s, i) => { if (s.highlight && html({ spec: q.visual!, override: s.highlight }) === base) still.push(`${q.id} 단계 ${i + 1}`); });
    }
    expect(still).toEqual([]);
  });

  it('새 도해를 쓰는 문항은 모든 단계에 강조가 있다', () => {
    const missing = allQuestions
      .filter((q) => q.visual && NEW_TYPES.has(q.visual.type))
      .flatMap((q) => q.steps.flatMap((s, i) => (s.highlight ? [] : [`${q.id} 단계 ${i + 1}`])));
    expect(missing).toEqual([]);
  });
});
