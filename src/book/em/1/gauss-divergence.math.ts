/**
 * 고르게 대전된 긴 원통(반지름 1, ρ/ε₀ = 1)을 가로로 자른 면에서, 작은 네모(상자의 단면)를 드나드는 양.
 * 전계는 안에서 r/2, 밖에서 1/(2r) 이고 원통의 축에서 멀어지는 쪽이다.
 */
export function fieldAt(x: number, y: number): [number, number] {
  const r2 = x * x + y * y;
  const k = 0.5 / Math.max(1, r2);
  return [k * x, k * y];
}

export type Side = 'right' | 'left' | 'top' | 'bottom';
/** 가운데 (cx, 0), 한 변 h 인 네모의 네 변을 바깥으로 지나는 양. 변을 따라 더한다(심프슨) */
export function faces(cx: number, h: number, n = 400): Record<Side, number> {
  const line = (f: (u: number) => number) => {
    let s = 0;
    for (let i = 0; i <= n; i++) s += f(-h / 2 + (h * i) / n) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
    return (s * h) / n / 3;
  };
  return {
    right: line((u) => fieldAt(cx + h / 2, u)[0]),
    left: line((u) => -fieldAt(cx - h / 2, u)[0]),
    top: line((u) => fieldAt(cx + u, h / 2)[1]),
    bottom: line((u) => -fieldAt(cx + u, -h / 2)[1]),
  };
}

/** 나간 것에서 들어온 것을 뺀 값을 네모의 넓이로 나눈다. h 가 작아지면 그 점의 발산(÷ ρ/ε₀)이 된다 */
export function spread(cx: number, h: number): number {
  const f = faces(cx, h);
  return (f.right + f.left + f.top + f.bottom) / (h * h);
}

/**
 * 표에 적는 수: 네모의 넓이로 나눈 값(전하 속 한 점의 발산을 100으로).
 * 합, 오른쪽, 왼쪽을 먼저 반올림하고 위+아래는 그 차로 적어, 화면의 수를 더하면 언제나 합이 된다.
 */
export function shown(cx: number, h: number) {
  const f = faces(cx, h);
  const to = (v: number) => Math.round((v / (h * h)) * 100) || 0;
  const [sum, right, left] = [to(f.right + f.left + f.top + f.bottom), to(f.right), to(f.left)];
  return { right, left, rest: sum - right - left, sum };
}
