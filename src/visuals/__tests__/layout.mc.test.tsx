import { describe, it } from 'vitest';
import { checkLayout, subjectCases } from './layout';

describe('mc 그림의 글자가 다른 글자, 선, 점에 걸리지 않는다', () => {
  it.each(subjectCases('mc'))('$name', checkLayout);
});
