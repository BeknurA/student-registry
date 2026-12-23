import { memo } from 'react';
import type { Student } from '@shared/types';
import type { Rank } from './selectStudents';

/** Creating a formatter costs far more than using one, so all rows share it. */
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

interface StudentRowProps {
  student: Student;
  rank: Rank;
  /** Position in the whole table, header included: the DOM holds only a part of it. */
  rowIndex: number;
  isSelected: boolean;
  onToggle: (id: string) => void;
}

export const StudentRow = memo(function StudentRow({ student, rank, rowIndex, isSelected, onToggle }: StudentRowProps) {
  return (
    <div className={isSelected ? 'row selected' : 'row'} role="row" aria-rowindex={rowIndex}>
      <span role="cell">
        <input type="checkbox" aria-label={`Select ${student.name}`} checked={isSelected} onChange={() => onToggle(student.id)} />
      </span>
      <span role="cell">{student.name}<small>{student.id}</small></span>
      <span role="cell">{student.programme}</span>
      <span role="cell">{student.group}</span>
      <span role="cell" className="numeric">{student.year}</span>
      <span role="cell" className={student.gpa < 2 ? 'numeric low' : 'numeric'}>{student.gpa.toFixed(2)}</span>
      <span role="cell" className="numeric">{rank.place} of {rank.outOf}</span>
      <span role="cell" className="numeric">{student.attendance}%</span>
      <span role="cell" className="numeric">{student.credits}</span>
      <span role="cell" className="soft">{dateFormat.format(new Date(student.enrolled))}</span>
      <span role="cell" className={student.status === 'Probation' ? 'low' : undefined}>{student.status}</span>
    </div>
  );
});
