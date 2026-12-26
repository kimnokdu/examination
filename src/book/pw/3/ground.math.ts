/**
 * 3상 Y 전원의 a상이 땅에 닿았을 때. 상전압 E = 1, 상마다 대지 정전용량 C 를 둔다.
 * 대칭좌표법으로 푼다(지락점의 저항은 0, 부하는 없음). 값은 크기를 견주려고 고른 것이다:
 * 1선의 용량 리액턴스 XC = 30, 전원의 정상·역상 리액턴스 X1 = 0.02, 영상 X0 = 3·X1.
 */
import { addC, complex, divC, fromPolar, magnitude, mulC, type Complex } from '../../cc/1/complex.math';

export type Earth = 'none' | 'solid' | 'resistor' | 'coil';
export const MODEL = { xc: 30, x1: 0.02, x0: 0.06, rn3: 0.3 } as const;

const scale = (k: number, z: Complex) => complex(k * z.re, k * z.im);
const sub = (a: Complex, b: Complex) => addC(a, scale(-1, b));
const A = fromPolar(1, 120);
const A2 = fromPolar(1, 240);
/** 전원의 상기전력 */
export const EMF = [complex(1), A2, A] as const;

/** 중성점 쪽 영상 회로의 어드미턴스 1/(3Zn + jX0) */
export function neutralY(earth: Earth): Complex {
  const { xc, x0, rn3 } = MODEL;
  if (earth === 'none') return complex(0);
  // 소호리액터: 3X_L + X0 = X_C 로 맞춘다
  return divC(complex(1), earth === 'solid' ? complex(0, x0) : earth === 'resistor' ? complex(rn3, x0) : complex(0, xc));
}

export function solve(earth: Earth, fault: boolean) {
  const { xc, x1 } = MODEL;
  const yn = neutralY(earth);
  const y0 = addC(yn, complex(0, 1 / xc));
  // 지락이 없으면 영상분도 없다
  const v0 = fault ? divC(complex(-1), addC(complex(1), mulC(complex(0, 2 * x1), y0))) : complex(0);
  const i0 = scale(-1, mulC(v0, y0));
  const drop = mulC(complex(0, x1), i0);
  const v1 = sub(complex(1), drop);
  const v2 = scale(-1, drop);
  /** a, b, c 의 대지전압 */
  const volts = [
    addC(v0, addC(v1, v2)),
    addC(v0, addC(mulC(A2, v1), mulC(A, v2))),
    addC(v0, addC(mulC(A, v1), mulC(A2, v2))),
  ] as const;
  /** 충전전류 3ωCE 를 1 로 본 크기의 기준 */
  const base = 3 / xc;
  /** 땅에서 중성점으로 올라가는 전류, 땅에서 각 선의 정전용량을 거쳐 선으로 가는 전류 */
  const neutral = scale(-3 / base, mulC(v0, yn));
  const cap = volts.map((v) => scale(1 / base, mulC(complex(0, -1 / xc), v)));
  /** 지락점에서 땅으로 흘러드는 전류 3I0 */
  const current = scale(3 / base, i0);
  /** 그림에서 대지의 자리: 건전상 화살표의 끝을 처음 삼각형의 꼭짓점에 두면 대지가 옮겨 간다 */
  const ground = sub(EMF[1], volts[1]);
  return { volts, v0, ground, current, neutral, cap, vb: magnitude(volts[1]), vc: magnitude(volts[2]) };
}

/**
 * 소호리액터(또는 비접지) 계통의 잔류전압. a상의 정전용량만 (1 + k)배이고, over 는 합조도(I_L/I_C − 1),
 * d 는 손실을 나타내는 몫(대지로 새는 컨덕턴스 ÷ ω·3C)이다. 값은 상전압 E 에 대한 비.
 */
export const residual = (k: number) => Math.abs(k) / (3 + k);
export const boosted = (k: number, over: number, d = 0.05) => residual(k) / Math.hypot(over, d);
