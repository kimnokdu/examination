export type DampingKind = 'undamped' | 'under' | 'critical' | 'over';
const DEG = 180 / Math.PI;

export function dampingKind(zeta: number): DampingKind {
  if (zeta <= 0) return 'undamped';
  if (Math.abs(zeta - 1) < 1e-9) return 'critical';
  return zeta < 1 ? 'under' : 'over';
}

export function overshoot(zeta: number): number {
  if (zeta <= 0) return 1;
  if (zeta >= 1) return 0;
  return Math.exp((-zeta * Math.PI) / Math.sqrt(1 - zeta * zeta));
}

export function firstOrderStep(t: number, tau: number): number {
  return t <= 0 ? 0 : 1 - Math.exp(-t / tau);
}

export function secondOrderStep(t: number, zeta: number, wn: number): number {
  if (t <= 0) return 0;
  switch (dampingKind(zeta)) {
    case 'undamped':
      return 1 - Math.cos(wn * t);
    case 'under': {
      const k = Math.sqrt(1 - zeta * zeta);
      return 1 - (Math.exp(-zeta * wn * t) * Math.sin(wn * k * t + Math.acos(zeta))) / k;
    }
    case 'critical':
      return 1 - (1 + wn * t) * Math.exp(-wn * t);
    case 'over': {
      const r = Math.sqrt(zeta * zeta - 1);
      const s1 = -wn * (zeta - r);
      const s2 = -wn * (zeta + r);
      return 1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2);
    }
  }
}

/** G(jω) = K / (jω (1+jωT1)(1+jωT2)) */
export function bodeType1(K: number, T1: number, T2: number, w: number) {
  const mag = K / (w * Math.hypot(1, w * T1) * Math.hypot(1, w * T2));
  return { magDb: 20 * Math.log10(mag), phaseDeg: -90 - (Math.atan(w * T1) + Math.atan(w * T2)) * DEG };
}

/** G(jω) = K / (1+jωT) */
export function bodeFirstOrder(K: number, T: number, w: number) {
  return { magDb: 20 * Math.log10(K / Math.hypot(1, w * T)), phaseDeg: -Math.atan(w * T) * DEG };
}

export function phaseCrossover(T1: number, T2: number): number {
  return 1 / Math.sqrt(T1 * T2);
}

export function gainMarginDb(K: number, T1: number, T2: number): number {
  return -bodeType1(K, T1, T2, phaseCrossover(T1, T2)).magDb;
}

export function gainCrossover(K: number, T1: number, T2: number): number {
  let lo = 1e-4;
  let hi = 1e4;
  for (let i = 0; i < 200; i++) {
    const mid = Math.sqrt(lo * hi);
    if (bodeType1(K, T1, T2, mid).magDb > 0) lo = mid; else hi = mid;
  }
  return Math.sqrt(lo * hi);
}

export function phaseMarginDeg(K: number, T1: number, T2: number): number {
  return 180 + bodeType1(K, T1, T2, gainCrossover(K, T1, T2)).phaseDeg;
}

/** G(jω) = K / jω */
export function bodeIntegrator(K: number, w: number) {
  return { magDb: 20 * Math.log10(K / w), phaseDeg: -90 };
}
