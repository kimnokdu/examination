import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Visual } from '../Visual';
import type { VisualSpec } from '../../content/types';

export const SMOKE_CASES: VisualSpec[] = [
  ...['vi', 'power', 'threePhase', 'rlc', 'syncGen', 'groundFault', 'unknown'].map((mode) => ({ type: 'phasor' as const, props: { mode, improveDeg: 20 } })),
  ...['rlcSeries', 'rlcParallel', 'transformerEq', 'wyeDelta', 'dcShunt', 'rlStep', 'unknown'].map((template) => ({ type: 'circuit' as const, props: { template } })),
  ...['phase', 'rectifier', 'resonance'].map((mode) => ({ type: 'waveform' as const, props: { mode } })),
  ...['half', 'threeHalf', 'threeFull'].map((rectifier) => ({ type: 'waveform' as const, props: { mode: 'rectifier', rectifier, alphaDeg: 30 } })),
  { type: 'stepResponse', props: { order: 1 } },
  ...[0, 0.5, 1, 2].map((zeta) => ({ type: 'stepResponse' as const, props: { order: 2, zeta } })),
  { type: 'bode', props: { model: 'type1third', K: 1 } },
  { type: 'bode', props: { model: 'type1third', K: 5 } },
  { type: 'bode', props: { model: 'firstOrder', K: 1, T: 0.1 } },
  ...['pointCharges', 'parallelPlate', 'image', 'unknown'].map((mode) => ({ type: 'electricField' as const, props: { mode } })),
  ...['wire', 'solenoid', 'parallelWires', 'movingConductor', 'unknown'].map((mode) => ({ type: 'magneticField' as const, props: { mode } })),
  { type: 'torqueSlip', props: { r2: 0.6 } },
  ...['pi', 'ferranti', 'fault', 'unknown'].map((mode) => ({ type: 'transmissionLine' as const, props: { mode } })),
  { type: 'transmissionLine', props: { mode: 'fault', items: [] } },
  { type: 'transmissionLine', props: { mode: 'fault', items: [{ label: '선로', pz: 0 }] } },
  ...['TN-S', 'TN-C', 'TN-C-S', 'TT', 'IT', 'unknown'].map((system) => ({ type: 'grounding' as const, props: { system, showDepth: true } })),
  ...['overhead', 'special', 'underground', 'unknown'].map((mode) => ({ type: 'clearance' as const, props: { mode } })),
];

describe('도해 스모크', () => {
  it.each(SMOKE_CASES.map((s) => [JSON.stringify(s), s] as const))('%s', (_, spec) => {
    const { container } = render(<Visual spec={spec} override={{ focus: ['V', 'R', 'output', 'overshoot', 'gm', 'lines', 'equip', 'force', 'plates', 'image', 'field', 'r', 'emf', 'tmax', 'start', 'operating', 'shift', 'Z', 'Y', 'Vs', 'Vr', 'charging', 'pz', 'fault', 'N', 'PE', 'PEN', 'sourceEarth', 'localEarth', 'exposed', 'depth', 'road', 'rail', 'bridge', 'other', 'height', 'direct', 'duct'] }} />);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });
});

describe('도해 SVG 수치 검증', () => {
  it.each(SMOKE_CASES.map((s) => [JSON.stringify(s), s] as const))('%s: 속성에 NaN/Infinity 없음 (슬라이더 양끝·버튼 조작 후에도)', (_, spec) => {
    const { container } = render(<Visual spec={spec} />);
    const bad = /NaN|Infinity|undefined/;
    expect(container.innerHTML).not.toMatch(bad);
    container.querySelectorAll('input[type=range]').forEach((el) => {
      const i = el as HTMLInputElement;
      for (const v of [i.min, i.max]) {
        fireEvent.change(i, { target: { value: v } });
        expect(container.innerHTML).not.toMatch(bad);
      }
    });
    container.querySelectorAll('button').forEach((b) => {
      fireEvent.click(b);
      expect(container.innerHTML).not.toMatch(bad);
    });
  });
});

describe('점전하 도해 sign2 속성', () => {
  it('sign2: 1 이면 같은 부호(반발력), 기본값은 흡인력', () => {
    const rep = render(<Visual spec={{ type: 'electricField', props: { mode: 'pointCharges', sign2: 1 } }} />);
    expect(rep.container.textContent).toContain('같은 부호: 반발력');
    const att = render(<Visual spec={{ type: 'electricField', props: { mode: 'pointCharges' } }} />);
    expect(att.container.textContent).toContain('다른 부호: 흡인력');
  });
});

describe('1선 지락 도해 fault 속성', () => {
  it('fault: true 이면 지락 화면(건전상 √3배)을, 기본값은 정상 화면을 보여준다', () => {
    const on = render(<Visual spec={{ type: 'phasor', props: { mode: 'groundFault', fault: true } }} />);
    expect(on.container.textContent).toContain('건전상(b, c)의 대지전압');
    const off = render(<Visual spec={{ type: 'phasor', props: { mode: 'groundFault' } }} />);
    expect(off.container.textContent).toContain('정상: 중성점 N = 대지 G');
  });
});
