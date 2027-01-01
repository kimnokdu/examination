// 정전압 발전기의 부하율 m. 출력은 전류에, 가변손은 전류의 제곱에 비례한다.
export function balance(m: number) {
  const output = 10000 * m;
  const fixed = 144;
  const variable = 400 * m * m;
  const input = output + fixed + variable;
  return { output, fixed, variable, input, efficiency: 100 * output / input };
}

// 열용량 12 kJ/K, 방열 계수 10 W/K. t는 분.
export function warming(t: number, watts: number) {
  const rise = watts / 10 * (1 - Math.exp(-t / 20));
  const cooling = rise * 10;
  return { rise, cooling, stored: watts - cooling };
}
