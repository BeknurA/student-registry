import { lazy, Suspense } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router';
import { useStudents } from '@shared/useStudents';
import { PageBoundary } from './PageBoundary';
import { StudentsPage } from './StudentsPage';

const loadAnalytics = () => import('./AnalyticsPage');
const AnalyticsPage = lazy(() => loadAnalytics().then((module) => ({ default: module.AnalyticsPage })));

/** Pointing at the link starts the download, so the page is usually ready by the click. */
const preloadAnalytics = () => void loadAnalytics().catch(() => undefined);

export function App() {
  const data = useStudents();
  const { pathname } = useLocation();

  return (
    <div className="app">
      <header className="topbar">
        <strong>Student Registry</strong>
        <nav>
          <NavLink to="/">Students</NavLink>
          <NavLink to="/analytics" onMouseEnter={preloadAnalytics} onFocus={preloadAnalytics}>Analytics</NavLink>
        </nav>
      </header>
      {data.status === 'loading' && <p className="message">Loading students…</p>}
      {data.status === 'error' && <p className="message" role="alert">The student list could not be loaded. Reload the page to try again.</p>}
      {data.status === 'ready' && (
        <PageBoundary key={pathname}>
          <Suspense fallback={<p className="message">Loading page…</p>}>
            <Routes>
              <Route path="/" element={<StudentsPage students={data.students} />} />
              <Route path="/analytics" element={<AnalyticsPage students={data.students} />} />
            </Routes>
          </Suspense>
        </PageBoundary>
      )}
    </div>
  );
}
