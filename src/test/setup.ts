import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { progressStore } from '../store/progressStore';
import { emptyProgress } from '../lib/progress';

afterEach(() => {
  cleanup();
  localStorage.clear();
  progressStore.setState({ progress: emptyProgress(), syncStatus: 'local' });
});
