export type SubjectId = 'em' | 'pw' | 'mc' | 'cc' | 'kec';

export interface Subject { id: SubjectId; name: string; short: string; colorVar: string; note?: string }

export type VisualType =
  | 'phasor' | 'circuit' | 'waveform' | 'electricField' | 'magneticField'
  | 'stepResponse' | 'bode' | 'torqueSlip' | 'transmissionLine' | 'grounding' | 'clearance'
  | 'refraction' | 'currentLoop' | 'coupledCoils' | 'skinDepth' | 'waveMedium' | 'displacementCurrent' | 'planeWave'
  | 'maxPower' | 'twoWattmeter' | 'sequenceNetwork' | 'feedback' | 'polePlane'
  | 'conductorSpacing' | 'lineDrop' | 'powerAngle' | 'lossBars' | 'demandCurve' | 'arrester' | 'differentialRelay'
  | 'lightningGuard' | 'hydro' | 'rankine'
  | 'windingPaths' | 'torqueSpeed' | 'speedLoad' | 'syncPoles' | 'shortCircuitRatio' | 'openDelta' | 'inductionPower' | 'converterMap'
  | 'voltageClass' | 'wireColors' | 'conductorSize' | 'peSize' | 'insulationTest' | 'testVoltage' | 'guyWire' | 'poleDepth';

export interface VisualSpec { type: VisualType; props?: Record<string, unknown> }

export interface ConceptTable { title: string; headers: string[]; rows: string[][] }

export interface Concept {
  id: string;
  subject: SubjectId;
  unit: string;
  title: string;
  frequency: 1 | 2 | 3;
  summary: string[];
  formulas: { label: string; tex: string }[];
  visual?: VisualSpec;
  tables?: ConceptTable[];
  points: string[];
  traps: string[];
  ref?: string; // 근거 조항 (예: 'KEC 142.3.1')
}

export interface SolutionStep { text: string; highlight?: Record<string, unknown> }

export interface Question {
  id: string;
  subject: SubjectId;
  conceptIds: string[];
  stem: string;
  choices: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  steps: SolutionStep[];
  tip?: string;
  /** undefined: 개념의 도해로 대체, null: 도해 없음 */
  visual?: VisualSpec | null;
  frequency: 1 | 2 | 3;
}
