import { memo } from 'react';
import { List, type RowComponentProps } from 'react-window';
import { COLUMNS, type Sort, type SortKey, type Student } from '@shared/types';
import type { Rank } from './selectStudents';
import { StudentRow } from './StudentRow';

const ROW_HEIGHT = 44; // --row-height in theme.css

interface TableHeadProps {
  sort: Sort;
  onSort: (key: SortKey) => void;
}

const TableHead = memo(function TableHead({ sort, onSort }: TableHeadProps) {
  return (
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
  );
});

interface RowData {
  students: Student[];
  ranks: Map<string, Rank>;
  selected: Set<string>;
  onToggle: (id: string) => void;
}

/**
 * react-window renders this wrapper for the rows in view and gives it a position.
 * The memoized StudentRow inside receives only its own data, so ticking one row
 * does not render the others again.
 */
function PositionedRow({ index, style, students, ranks, selected, onToggle }: RowComponentProps<RowData>) {
  const student = students[index]!;
  return (
    <div style={style} role="presentation">
      <StudentRow
        student={student}
        rank={ranks.get(student.id)!}
        rowIndex={index + 2}
        isSelected={selected.has(student.id)}
        onToggle={onToggle}
      />
    </div>
  );
}

const rowKey = (index: number, { students }: RowData) => students[index]!.id;

interface StudentTableProps extends RowData, TableHeadProps {}

export function StudentTable({ students, ranks, selected, sort, onSort, onToggle }: StudentTableProps) {
  return (
    <div className="table" role="table" aria-label="Students" aria-rowcount={students.length + 1}>
      <TableHead sort={sort} onSort={onSort} />
      {students.length === 0 ? (
        <p className="message">No students match these filters.</p>
      ) : (
        <List
          className="table-body"
          role="rowgroup"
          rowComponent={PositionedRow}
          rowCount={students.length}
          rowHeight={ROW_HEIGHT}
          rowKey={rowKey}
          rowProps={{ students, ranks, selected, onToggle }}
          overscanCount={8}
        />
      )}
    </div>
  );
}
