import { NavLink, Route, Routes } from 'react-router';
import { useStudents } from '@shared/useStudents';
import { AnalyticsPage } from './AnalyticsPage';
import { StudentsPage } from './StudentsPage';

export function App() {
  const data = useStudents();

  return (
    <div className="app">
      <header className="topbar">
        <strong>Student Registry</strong>
        <nav>
          <NavLink to="/">Students</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
        </nav>
      </header>
      {data.status === 'loading' && <p className="message">Loading students…</p>}
      {data.status === 'error' && <p className="message" role="alert">The student list could not be loaded. Reload the page to try again.</p>}
      {data.status === 'ready' && (
        <Routes>
          <Route path="/" element={<StudentsPage students={data.students} />} />
          <Route path="/analytics" element={<AnalyticsPage students={data.students} />} />
        </Routes>
      )}
    </div>
  );
}
