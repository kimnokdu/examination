import { Routes, Route } from 'react-router-dom';
import AppShell from './components/AppShell';
import HomePage from './features/home/HomePage';
import SubjectsPage from './features/subjects/SubjectsPage';
import SubjectDetailPage from './features/subjects/SubjectDetailPage';
import ConceptPage from './features/concept/ConceptPage';
import QuizSetupPage from './features/quiz/QuizSetupPage';
import QuizRunPage from './features/quiz/QuizRunPage';
import MockExamPage from './features/mock/MockExamPage';
import ReviewPage from './features/review/ReviewPage';
import StatsPage from './features/stats/StatsPage';
import NoticesPage from './features/notices/NoticesPage';
import NotFound from './features/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="subjects" element={<SubjectsPage />} />
        <Route path="subjects/:subjectId" element={<SubjectDetailPage />} />
        <Route path="concepts/:conceptId" element={<ConceptPage />} />
        <Route path="quiz" element={<QuizSetupPage />} />
        <Route path="quiz/run" element={<QuizRunPage />} />
        <Route path="mock" element={<MockExamPage />} />
        <Route path="review" element={<ReviewPage />} />
        <Route path="stats" element={<StatsPage />} />
        <Route path="notices" element={<NoticesPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
