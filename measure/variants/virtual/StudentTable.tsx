import { List, type RowComponentProps } from 'react-window';
import { COLUMNS, type Sort, type SortKey, type Student } from '@shared/types';
import { StudentRow } from './StudentRow';

interface RowData {
  students: Student[];
  allStudents: Student[];
  selected: Set<string>;
  onToggle: (id: string) => void;
}

function PositionedRow({ index, style, students, allStudents, selected, onToggle }: RowComponentProps<RowData>) {
  const student = students[index]!;
  return (
    <div style={style} role="presentation">
      <StudentRow student={student} allStudents={allStudents} isSelected={selected.has(student.id)} onToggle={() => onToggle(student.id)} />
    </div>
  );
}

const rowKey = (index: number, { students }: RowData) => students[index]!.id;

interface StudentTableProps {
  students: Student[];
  allStudents: Student[];
  selected: Set<string>;
  sort: Sort;
  onSort: (key: SortKey) => void;
  onToggle: (id: string) => void;
}

export function StudentTable({ students, allStudents, selected, sort, onSort, onToggle }: StudentTableProps) {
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
      {students.length === 0 ? (
        <p className="message">No students match these filters.</p>
      ) : (
        <List
          className="table-body"
          role="rowgroup"
          rowComponent={PositionedRow}
          rowCount={students.length}
          rowHeight={44}
          rowKey={rowKey}
          rowProps={{ students, allStudents, selected, onToggle }}
          overscanCount={8}
        />
      )}
    </div>
  );
}
