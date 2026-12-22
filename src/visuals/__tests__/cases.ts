import type { VisualSpec, VisualType } from '../../content/types';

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
  { type: 'refraction' }, { type: 'refraction', props: { theta1: 60, eps1: 6, eps2: 2 } },
  { type: 'currentLoop' }, { type: 'currentLoop', props: { a: 0.05 } },
  { type: 'coupledCoils' }, { type: 'coupledCoils', props: { L1: 16, L2: 4, k: 0.25, aiding: false } },
  { type: 'skinDepth' }, { type: 'skinDepth', props: { n: 25 } },
  { type: 'waveMedium' }, { type: 'waveMedium', props: { eps: 1, mu: 4 } },
  { type: 'displacementCurrent' }, { type: 'displacementCurrent', props: { charging: false } },
  { type: 'planeWave' },
  { type: 'maxPower' }, { type: 'maxPower', props: { xl: 1 } },
  { type: 'twoWattmeter' }, { type: 'twoWattmeter', props: { w1: 300, w2: 300 } }, { type: 'twoWattmeter', props: { w1: 200, w2: 500 } },
  { type: 'sequenceNetwork' },
  { type: 'feedback' }, { type: 'feedback', props: { g: ['10', 's+1'], h: ['1'], closed: ['10', 's+11'], closedPos: ['10', 's−9'] } }, { type: 'feedback', props: { positive: true } },
  { type: 'polePlane' }, { type: 'polePlane', props: { K: 6 } }, { type: 'polePlane', props: { K: -2 } },
  { type: 'stepResponse', props: { order: 1, tau: 0.5, gain: 2.5 } },
  { type: 'bode', props: { model: 'integrator', K: 10 } },
];

/** 글자 배치까지 검사하는 도해. 나머지(torqueSlip·grounding)는 뒤 Task 에서 고치며 추가한다. */
export const CHECKED_TYPES: ReadonlySet<VisualType> = new Set<VisualType>([
  'circuit', 'waveform', 'stepResponse', 'bode', 'electricField', 'magneticField', 'transmissionLine', 'clearance',
  'refraction', 'currentLoop', 'coupledCoils', 'skinDepth', 'waveMedium', 'displacementCurrent', 'planeWave',
  'phasor', 'maxPower', 'twoWattmeter', 'sequenceNetwork', 'feedback', 'polePlane',
]);
