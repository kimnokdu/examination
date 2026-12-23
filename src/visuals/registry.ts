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
import VoltageClass from './kec/VoltageClass';
import WireColors from './kec/WireColors';
import ConductorSize from './kec/ConductorSize';
import PeSize from './kec/PeSize';
import InsulationTest from './kec/InsulationTest';
import TestVoltage from './kec/TestVoltage';
import GuyWire from './kec/GuyWire';
import PoleDepth from './kec/PoleDepth';
import Refraction from './em/Refraction';
import CurrentLoop from './em/CurrentLoop';
import CoupledCoils from './em/CoupledCoils';
import SkinDepth from './em/SkinDepth';
import WaveMedium from './em/WaveMedium';
import DisplacementCurrent from './em/DisplacementCurrent';
import PlaneWave from './em/PlaneWave';
import LineCharge from './em/LineCharge';
import ChargedSphere from './em/ChargedSphere';
import CapacitorEnergy from './em/CapacitorEnergy';
import MaxPower from './cc/MaxPower';
import TwoWattmeter from './cc/TwoWattmeter';
import SequenceNetwork from './cc/SequenceNetwork';
import Feedback from './cc/Feedback';
import PolePlane from './cc/PolePlane';
import ConductorSpacing from './pw/ConductorSpacing';
import LineDrop from './pw/LineDrop';
import PowerAngle from './pw/PowerAngle';
import LossBars from './pw/LossBars';
import DemandCurve from './pw/DemandCurve';
import Arrester from './pw/Arrester';
import DifferentialRelay from './pw/DifferentialRelay';
import LightningGuard from './pw/LightningGuard';
import Hydro from './pw/Hydro';
import Rankine from './pw/Rankine';
import BundledConductor from './pw/BundledConductor';
import PetersenCoil from './pw/PetersenCoil';
import WindingPaths from './mc/WindingPaths';
import TorqueSpeed from './mc/TorqueSpeed';
import SpeedLoad from './mc/SpeedLoad';
import SyncPoles from './mc/SyncPoles';
import ShortCircuitRatio from './mc/ShortCircuitRatio';
import OpenDelta from './mc/OpenDelta';
import InductionPower from './mc/InductionPower';
import ConverterMap from './mc/ConverterMap';
import SaturationCurve from './mc/SaturationCurve';
import VoltageRegulation from './mc/VoltageRegulation';
import MaxEfficiency from './mc/MaxEfficiency';
import ParallelBank from './mc/ParallelBank';

export const visualRegistry: Record<VisualType, ComponentType<any>> = {
  phasor: Phasor, circuit: Circuit, waveform: Waveform, stepResponse: StepResponse, bode: Bode,
  electricField: ElectricField, magneticField: MagneticField, torqueSlip: TorqueSlip,
  transmissionLine: TransmissionLine, grounding: Grounding, clearance: Clearance,
  refraction: Refraction, currentLoop: CurrentLoop, coupledCoils: CoupledCoils, skinDepth: SkinDepth,
  waveMedium: WaveMedium, displacementCurrent: DisplacementCurrent, planeWave: PlaneWave,
  lineCharge: LineCharge, chargedSphere: ChargedSphere, capacitorEnergy: CapacitorEnergy,
  maxPower: MaxPower, twoWattmeter: TwoWattmeter, sequenceNetwork: SequenceNetwork, feedback: Feedback, polePlane: PolePlane,
  conductorSpacing: ConductorSpacing, lineDrop: LineDrop, powerAngle: PowerAngle, lossBars: LossBars, demandCurve: DemandCurve,
  arrester: Arrester, differentialRelay: DifferentialRelay, lightningGuard: LightningGuard, hydro: Hydro, rankine: Rankine,
  bundledConductor: BundledConductor, petersenCoil: PetersenCoil,
  windingPaths: WindingPaths, torqueSpeed: TorqueSpeed, speedLoad: SpeedLoad, syncPoles: SyncPoles, shortCircuitRatio: ShortCircuitRatio, openDelta: OpenDelta, inductionPower: InductionPower, converterMap: ConverterMap,
  saturationCurve: SaturationCurve, voltageRegulation: VoltageRegulation, maxEfficiency: MaxEfficiency, parallelBank: ParallelBank,
  voltageClass: VoltageClass, wireColors: WireColors, conductorSize: ConductorSize, peSize: PeSize, insulationTest: InsulationTest, testVoltage: TestVoltage, guyWire: GuyWire, poleDepth: PoleDepth,
};
