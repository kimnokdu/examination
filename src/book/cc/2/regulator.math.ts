// 두 꺾임주파수의 기하평균은 1 rad/s. 지상은 고주파 이득을 1로 맞춘다.
export function correction(w: number, lead: boolean) {
  const a = lead ? 2 : 0.5;
  const b = 1/a;
  return {
    gain: (lead ? 1 : 4)*Math.hypot(1,a*w)/Math.hypot(1,b*w),
    phase: (Math.atan(a*w)-Math.atan(b*w))*180/Math.PI,
  };
}

export const modes = ['P','I','D','PI','PD','PID'] as const;
export type Mode = typeof modes[number];
export const errorAt = (t: number) => 1-Math.cos(t);
// 비례이득 1, 적분시간 2초, 미분시간 1초
export function command(t: number, mode: Mode) {
  return (mode.includes('P') ? errorAt(t) : 0)
    + (mode.includes('I') ? (t-Math.sin(t))/2 : 0)
    + (mode.includes('D') ? Math.sin(t) : 0);
}
