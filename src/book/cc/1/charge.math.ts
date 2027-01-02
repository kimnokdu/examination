// 3 Ω 부하. 전위 그림은 1 V마다 8칸, 점은 1 C마다 한 간격 이동한다.
export function loop(e: number, phase: number) {
  return { top: 236 - 8 * e, current: e / 3, at: phase * 6 * (e / 3) * 20 };
}

export function reference(reverseV: boolean, reverseI: boolean) {
  const v = reverseV ? -6 : 6;
  const i = reverseI ? -2 : 2;
  return { v, i, passive: reverseV === reverseI, power: (reverseV === reverseI ? 1 : -1) * v * i };
}

export function controlled(currentIn: boolean, currentOut: boolean, input: number) {
  const gain = currentIn ? (currentOut ? 3 : 4) : (currentOut ? 0.5 : 2);
  return { gain, output: gain * input };
}

export function equivalent(load: number) {
  const i = 18 / (3 + load);
  return { i, v: i * load, leak: 6 - i, drop: 3 * i };
}
