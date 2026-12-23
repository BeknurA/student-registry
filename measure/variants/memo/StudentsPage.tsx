import { useCallback, useState } from 'react';
import type { Filters, Sort, SortKey, Student } from '@shared/types';
import { StatStrip } from './StatStrip';
import { StudentTable } from './StudentTable';
import { Toolbar } from './Toolbar';

export function StudentsPage({ students }: { students: Student[] }) {
  const [filters, setFilters] = useState<Filters>({ query: '', programme: '', status: '' });
  const [sort, setSort] = useState<Sort>({ key: 'name', descending: false });
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const visible = students
    .filter((student) => {
      const query = filters.query.trim().toLowerCase();
      return (
        (student.name.toLowerCase().includes(query) ||
          student.id.toLowerCase().includes(query) ||
          student.group.toLowerCase().includes(query)) &&
        (filters.programme === '' || student.programme === filters.programme) &&
        (filters.status === '' || student.status === filters.status)
      );
    })
    .sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      const order = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en');
      return sort.descending ? -order : order;
    });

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
      <Toolbar
        filters={filters}
        onChange={setFilters}
        exported={selected.size > 0 ? students.filter((student) => selected.has(student.id)) : visible}
      />
      <StudentTable
        students={visible}
        allStudents={students}
        selected={selected}
        sort={sort}
        onSort={changeSort}
        onToggle={toggle}
      />
    </main>
  );
}
