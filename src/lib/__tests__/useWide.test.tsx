import css from '../../theme.css?raw';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { fakeWide } from '../../test/fakeWide';
import { useWide, WIDE } from '../useWide';

const Probe = () => <p>{useWide() ? '두 쪽' : '한 쪽'}</p>;

describe('useWide', () => {
  it('접거나 펼치면 따라 바뀌고, 화면을 떠나면 더 듣지 않는다', () => {
    const screenWidth = fakeWide(true);
    const { unmount } = render(<Probe />);
    expect(screen.getByText('두 쪽')).toBeInTheDocument();
    screenWidth.set(false);
    expect(screen.getByText('한 쪽')).toBeInTheDocument();
    unmount();
    expect(screenWidth.listeners.size).toBe(0);
  });

  it('두 쪽으로 나누는 폭이 theme.css 와 같다', () => {
    expect(css).toContain(`@media ${WIDE} {`);
  });
});
