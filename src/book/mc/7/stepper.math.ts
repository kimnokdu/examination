/** 스테핑모터(가변 자기저항형): 고정자 3상 6극, 회전자 4이. 각은 도, 반시계가 + */
export const TEETH = 4;
export const AXES = [0, 60, 120] as const;
/** 시간 막대의 길이. 어느 쪽으로 켜도 회전자가 처음 자리로 돌아오는 펄스 수(1-2상이면 24개에 한 바퀴) */
export const PULSES = 24;
export type Drive = 'full' | 'half';
export const stepAngle = (drive: Drive) => (drive === 'full' ? 360 / (AXES.length * TEETH) : 360 / (AXES.length * TEETH) / 2);

const mod = (a: number, n: number) => ((a % n) + n) % n;
/** k 번째 펄스 뒤에 전류가 흐르는 상(0 A, 1 B, 2 C). back 이면 A→C→B */
export function excited(k: number, drive: Drive, back: boolean): number[] {
  const at = (i: number) => mod(back ? -i : i, 3);
  if (drive === 'full') return [at(mod(k, 3))];
  const j = mod(k, 6);
  return j % 2 === 0 ? [at(j / 2)] : [at((j - 1) / 2), at((j + 1) / 2)];
}
/** 켜진 상들이 회전자를 돌리는 힘(한 상의 최댓값이 1). 이가 극과 마주 보는 쪽으로 당긴다 */
export const pull = (theta: number, on: readonly number[]) => on.reduce((s, p) => s - Math.sin((TEETH * (theta - AXES[p]) * Math.PI) / 180), 0);
/** k 번째 펄스 뒤에 멈추는 각. 회전자는 상을 켜는 차례와 반대로 돈다 */
export const rest = (k: number, drive: Drive, back: boolean) => (back ? 1 : -1) * k * stepAngle(drive) || 0;

/** 한 스텝의 움직임을 운동방정식으로 푼 표. 처음에 delta 만큼 떨어져 있다가 0 으로 간다 */
const N = 400;
function swing(delta: number): number[] {
  const out = [delta];
  let [x, v] = [delta, 0];
  const sub = 10;
  const dt = 1 / (N * sub);
  for (let i = 1; i <= N * sub; i++) {
    v += (-(170 * (180 / Math.PI) / TEETH) * Math.sin((TEETH * x * Math.PI) / 180) - 9 * v) * dt;
    x += v * dt;
    if (i % sub === 0) out.push(x);
  }
  return out;
}
const TABLE: Record<Drive, number[]> = { full: swing(stepAngle('full')), half: swing(stepAngle('half')) };
/** 1초에 펄스 하나. 때 t 의 펄스 수와 회전자 각 */
export function stepper(t: number, drive: Drive, back: boolean) {
  const k = Math.floor(t + 1e-9);
  const u = Math.max(0, Math.min(1, t - k)) * N;
  const i = Math.min(N - 1, Math.floor(u));
  const table = TABLE[drive];
  const left = k === 0 ? 0 : table[i] + (table[i + 1] - table[i]) * (u - i);
  return { k, on: excited(k, drive, back), angle: rest(k, drive, back) + (back ? -1 : 1) * left, rest: rest(k, drive, back) };
}
