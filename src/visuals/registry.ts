import type { ComponentType } from 'react';
import type { VisualType } from '../content/types';
import Phasor from './Phasor';
import Circuit from './Circuit';
import Waveform from './Waveform';
import StepResponse from './StepResponse';
import Bode from './Bode';
import ElectricField from './ElectricField';
import MagneticField from './MagneticField';
import TorqueSlip from './TorqueSlip';
import TransmissionLine from './TransmissionLine';
import Grounding from './Grounding';
import Clearance from './Clearance';

export const visualRegistry: Record<VisualType, ComponentType<any>> = {
  phasor: Phasor, circuit: Circuit, waveform: Waveform, stepResponse: StepResponse, bode: Bode,
  electricField: ElectricField, magneticField: MagneticField, torqueSlip: TorqueSlip,
  transmissionLine: TransmissionLine, grounding: Grounding, clearance: Clearance,
};
