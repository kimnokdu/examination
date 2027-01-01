import { describe, expect, it } from 'vitest';
import { COLD, emf, HOT, joule, peltier, thomson, tint } from './thermo.math';

describe('열전현상', () => {
  it('온도차가 없으면 기전력이 없고, 두 온도를 바꾸면 부호가 바뀐다', () => {
    expect(emf(70, 70)).toBe(0);
    expect(emf(100, 0)).toBeCloseTo(4);
    expect(emf(0, 100)).toBeCloseTo(-4);
  });
  it('중간온도의 법칙', () => {
    expect(emf(200, 20)).toBeCloseTo(emf(200, 80) + emf(80, 20));
  });
  it('제벡 전류를 그대로 흘려 주면 뜨거운 접점이 흡열한다(온도차를 줄이는 쪽)', () => {
    // 왼쪽이 뜨거우면 전류는 +1
    expect(Math.sign(emf(100, 0))).toBe(1);
    expect(peltier(1, 'left')).toBe('absorb');
    expect(peltier(1, 'right')).toBe('release');
  });
  it('펠티에와 톰슨은 전류를 뒤집으면 바뀌고, 줄열은 바뀌지 않는다', () => {
    expect(peltier(-1, 'left')).toBe('release');
    expect(thomson(1)).toBe('absorb');
    expect(thomson(-1)).toBe('release');
    expect(joule(1)).toBe(joule(-1));
  });
  it('색의 양 끝', () => {
    expect(tint(0)).toBe(COLD);
    expect(tint(1)).toBe(HOT);
  });
});
