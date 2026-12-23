import { COLUMNS, type Sort, type SortKey, type Student } from '@shared/types';
import type { Rank } from './selectStudents';
import { StudentRow } from './StudentRow';

interface StudentTableProps {
  students: Student[];
  ranks: Map<string, Rank>;
  selected: Set<string>;
  sort: Sort;
  onSort: (key: SortKey) => void;
  onToggle: (id: string) => void;
}

export function StudentTable({ students, ranks, selected, sort, onSort, onToggle }: StudentTableProps) {
  return (
    <div className="table" role="table" aria-label="Students" aria-rowcount={students.length + 1}>
      <div className="row head" role="row">
        <span role="columnheader" aria-label="Selected" />
        {COLUMNS.map(({ key, label, numeric }) => (
          <span
            key={label}
            role="columnheader"
            className={numeric ? 'numeric' : undefined}
            aria-sort={key === sort.key ? (sort.descending ? 'descending' : 'ascending') : undefined}
          >
            {key ? <button type="button" onClick={() => onSort(key)}>{label}</button> : label}
          </span>
        ))}
      </div>
      <div className="table-body" role="rowgroup">
        {students.length === 0 && <p className="message">No students match these filters.</p>}
        {students.map((student) => (
          <StudentRow
            key={student.id}
            student={student}
            rank={ranks.get(student.id)!}
            isSelected={selected.has(student.id)}
            onToggle={() => onToggle(student.id)}
          />
        ))}
      </div>
    </div>
  );
}
