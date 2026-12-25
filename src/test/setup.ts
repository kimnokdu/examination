import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { progressStore } from '../store/progressStore';
import { forgetKeptStates } from '../lib/keepState';
import { emptyBook } from '../lib/bookMarks';
import { emptyProgress } from '../lib/progress';

// jsdom 은 window.scrollTo 를 구현하지 않아 경고가 나므로 무시 처리한다.
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  progressStore.setState({ progress: emptyProgress(), book: emptyBook(), syncStatus: 'local' });
  localStorage.clear();
  forgetKeptStates();
  vi.unstubAllGlobals();
});
