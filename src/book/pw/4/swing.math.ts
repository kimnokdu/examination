export const rad = Math.PI / 180;
export const power = (deg: number, percent = 0) => Math.sin(deg * rad) / (1 - percent / 100);
export const load = 0.5;
export const start = Math.asin(load);
export const limit = Math.PI - start;
// f = 50 Hz, H = 5 s. 고장 중 출력 0, 제거 뒤 원래 곡선 복귀
const gain = Math.PI * 50 / 5;
export function areas(tc: number) {
  const clear = start + gain * load * tc ** 2 / 2;
  const a = load * (clear - start);
  const b = Math.cos(clear) - Math.cos(limit) - load * (limit - clear);
  return { clear, a, b };
}

// 고장 중의 해에서 출발해 속도 베를레법으로 적분한다.
export function swing(t: number, tc: number) {
  const u = Math.min(t, tc);
  let angle = areas(u).clear;
  let speed = gain * load * u;
  const n = Math.max(1, Math.ceil((t - u) * 1000));
  const h = (t - u) / n;
  for (let i = 0; i < n && angle < Math.PI; i++) {
    speed += h * gain * (load - Math.sin(angle)) / 2;
    angle += h * speed;
    speed += h * gain * (load - Math.sin(angle)) / 2;
  }
  return { angle: Math.min(angle, Math.PI), speed, lost: angle >= Math.PI };
}

// x'' + 2d x' + 25x = 0, 처음 변위 1, 처음 속도 0
export function deviation(t: number, d: number) {
  const w = Math.sqrt(25 - d * d);
  return Math.exp(-d * t) * (Math.cos(w * t) + d / w * Math.sin(w * t));
}
