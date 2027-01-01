// 무부하, 손실 무시. V=1, E는 무부하 정상여자 기준. 3V²/Xs = 1000 kvar
export function compensation(e: number, load: number) {
  const machine = Math.round((1 - e) * 1000);
  const grid = load + machine;
  return { machine, grid, kva: Math.hypot(800, grid) };
}
