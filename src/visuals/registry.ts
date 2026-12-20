import type { ComponentType } from 'react';
import type { VisualType } from '../content/types';
import Phasor from './Phasor';
import Circuit from './Circuit';
import Waveform from './Waveform';
import StepResponse from './StepResponse';
import Bode from './Bode';

export const visualRegistry: Partial<Record<VisualType, ComponentType<any>>> = {
  phasor: Phasor, circuit: Circuit, waveform: Waveform, stepResponse: StepResponse, bode: Bode,
};
