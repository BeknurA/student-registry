import { useCallback, useMemo, useState } from 'react';
import type { Filters, Sort, SortKey, Student } from '@shared/types';
import { rankByGroup, selectStudents } from './selectStudents';
import { StatStrip } from './StatStrip';
import { StudentTable } from './StudentTable';
import { Toolbar } from './Toolbar';

export function StudentsPage({ students }: { students: Student[] }) {
  const [filters, setFilters] = useState<Filters>({ query: '', programme: '', status: '' });
  const [sort, setSort] = useState<Sort>({ key: 'name', descending: false });
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const ranks = useMemo(() => rankByGroup(students), [students]);
  const visible = useMemo(() => selectStudents(students, filters, sort), [students, filters, sort]);
  const exported = useMemo(
    () => (selected.size > 0 ? students.filter((student) => selected.has(student.id)) : visible),
    [students, selected, visible],
  );

  // Functional updates keep both callbacks the same for the life of the page.
  const changeSort = useCallback((key: SortKey) => {
    setSort((current) => ({ key, descending: current.key === key && !current.descending }));
  }, []);

  const toggle = useCallback((id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }, []);

  return (
    <main className="page">
      <div className="page-head">
        <h1>Students</h1>
        <StatStrip students={visible} selectedCount={selected.size} />
      </div>
      <Toolbar filters={filters} onChange={setFilters} exported={exported} />
      <StudentTable students={visible} ranks={ranks} selected={selected} sort={sort} onSort={changeSort} onToggle={toggle} />
    </main>
  );
}
