export type SubjectId = 'em' | 'pw' | 'mc' | 'cc' | 'kec';

export interface Subject { id: SubjectId; name: string; short: string; colorVar: string; note?: string }

export type VisualType =
  | 'phasor' | 'circuit' | 'waveform' | 'electricField' | 'magneticField'
  | 'stepResponse' | 'bode' | 'torqueSlip' | 'transmissionLine' | 'grounding' | 'clearance'
  | 'refraction' | 'currentLoop' | 'coupledCoils' | 'skinDepth' | 'waveMedium' | 'displacementCurrent' | 'planeWave'
  | 'lineCharge' | 'chargedSphere' | 'capacitorEnergy'
  | 'maxPower' | 'twoWattmeter' | 'sequenceNetwork' | 'feedback' | 'polePlane'
  | 'conductorSpacing' | 'lineDrop' | 'powerAngle' | 'lossBars' | 'demandCurve' | 'arrester' | 'differentialRelay'
  | 'lightningGuard' | 'hydro' | 'rankine' | 'bundledConductor' | 'petersenCoil'
  | 'windingPaths' | 'torqueSpeed' | 'speedLoad' | 'syncPoles' | 'shortCircuitRatio' | 'openDelta' | 'inductionPower' | 'converterMap'
  | 'saturationCurve' | 'voltageRegulation' | 'maxEfficiency' | 'parallelBank'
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
  /** 개념 카드의 첫 그림. 그림이 따로 없는 문항의 해설에도 쓴다 */
  visual?: VisualSpec;
  /** 그림이 여러 장일 때 첫 그림의 버튼 이름과 나머지 그림 */
  visualLabel?: string;
  moreVisuals?: { label: string; spec: VisualSpec }[];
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
  /** 없으면 개념의 첫 그림을 쓴다 */
  visual?: VisualSpec;
  frequency: 1 | 2 | 3;
}
