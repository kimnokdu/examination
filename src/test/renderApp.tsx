import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { progressStore } from '../store/progressStore';
import { emptyProgress, type Progress } from '../lib/progress';

export function renderApp(path: string, progress: Partial<Progress> = {}) {
  progressStore.setState({ progress: { ...emptyProgress(), ...progress } });
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}
