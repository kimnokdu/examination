import { describe, it } from 'vitest';
import { SMOKE_CASES } from './cases';
import { checkLayout } from './layout';

describe('여러 props 로 그린 그림의 글자가 다른 글자, 선, 점에 걸리지 않는다', () => {
  it.each(SMOKE_CASES.map((spec) => ({ name: JSON.stringify(spec), spec })))('$name', checkLayout);
});
