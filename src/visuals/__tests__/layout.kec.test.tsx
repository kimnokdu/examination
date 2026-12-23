import { describe, it } from 'vitest';
import { checkLayout, subjectCases } from './layout';

describe('kec 그림의 글자가 다른 글자, 선, 점에 걸리지 않는다', () => {
  it.each(subjectCases('kec'))('$name', checkLayout);
});
