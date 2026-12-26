/** 1-2: 수압관의 밸브를 급히 닫은 뒤 조압수조의 수위. 저수지 수면을 0 으로 잰 그림의 눈금 */
export const SURGE = { drop: 0.2, rise: 1.2, omega: Math.PI / 2, beta: 0.17 };

const wd = Math.sqrt(SURGE.omega ** 2 - SURGE.beta ** 2);
/** 닫은 뒤 u 초의 수위. u<=0 이면 정상 운전(압력수로의 손실만큼 낮다). 감쇠 진동 z'' + 2βz' + ω²z = 0 의 해 */
export function surgeLevel(u: number): number {
  const { drop, rise, beta } = SURGE;
  if (u <= 0) return -drop;
  return Math.exp(-beta * u) * (-drop * Math.cos(wd * u) + ((rise - beta * drop) / wd) * Math.sin(wd * u));
}

/** 그림의 한 바퀴(닫은 뒤 7초) 동안 수위가 오르내리는 아래 끝과 위 끝 */
export const SWING = (() => {
  const all = Array.from({ length: 701 }, (_, i) => surgeLevel(i / 100));
  return { low: Math.min(...all), high: Math.max(...all) };
})();
