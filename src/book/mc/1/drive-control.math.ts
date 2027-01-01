import { BENCH, bench } from './motor.math';

// 일정한 부하 토크와 일정한 전류로 가속한다. 관성에 따라 달라지는 가속 시간을 1로 둔다.
export function starting(q: number) {
  const current = 2 * BENCH.rated;
  const E = (BENCH.V - current * BENCH.Ra) * q;
  const N = E / BENCH.ke;
  return { E, N, extra: (BENCH.V - E) / current - BENCH.Ra, direct: bench(N).Ia, current };
}

// 기준 자속에서 10 A가 필요한 부하. 회전손은 무시한다.
export function controls(q: number) {
  const point = (V: number, extra: number, flux: number) => {
    const I = 10 / flux;
    const N = (V - I * (BENCH.Ra + extra)) / (BENCH.ke * flux);
    return { N, I, heat: I * I * extra };
  };
  const drop = 100 * q;
  const flux = 1 - q / 2;
  return [
    { name: '전압', setting: (BENCH.V - drop) + ' V', ...point(BENCH.V - drop, 0, 1) },
    { name: '저항', setting: drop / 10 + ' Ω 추가', ...point(BENCH.V, drop / 10, 1) },
    { name: '계자', setting: Math.round(100 * flux) + ' % 자속', ...point(BENCH.V, 0, flux) },
  ];
}
