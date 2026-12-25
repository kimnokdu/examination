import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { progressStore } from '../store/progressStore';
import { emptyBook, type BookMarks } from '../lib/bookMarks';
import { emptyProgress, type Progress } from '../lib/progress';

export function renderApp(path: string, progress: Partial<Progress> = {}, book: Partial<BookMarks> = {}) {
  progressStore.setState({ progress: { ...emptyProgress(), ...progress }, book: { ...emptyBook(), ...book } });
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}
