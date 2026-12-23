import { memo } from 'react';
import type { Student } from '@shared/types';

interface StudentRowProps {
  student: Student;
  allStudents: Student[];
  isSelected: boolean;
  onToggle: (id: string) => void;
}

export const StudentRow = memo(function StudentRow({ student, allStudents, isSelected, onToggle }: StudentRowProps) {
  const group = allStudents.filter((other) => other.group === student.group);
  const rank = group.filter((other) => other.gpa > student.gpa).length + 1;
  const enrolled = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(student.enrolled));

  return (
    <div className={isSelected ? 'row selected' : 'row'} role="row">
      <span role="cell">
        <input type="checkbox" aria-label={`Select ${student.name}`} checked={isSelected} onChange={() => onToggle(student.id)} />
      </span>
      <span role="cell">{student.name}<small>{student.id}</small></span>
      <span role="cell">{student.programme}</span>
      <span role="cell">{student.group}</span>
      <span role="cell" className="numeric">{student.year}</span>
      <span role="cell" className={student.gpa < 2 ? 'numeric low' : 'numeric'}>{student.gpa.toFixed(2)}</span>
      <span role="cell" className="numeric">{rank} of {group.length}</span>
      <span role="cell" className="numeric">{student.attendance}%</span>
      <span role="cell" className="numeric">{student.credits}</span>
      <span role="cell" className="soft">{enrolled}</span>
      <span role="cell" className={student.status === 'Probation' ? 'low' : undefined}>{student.status}</span>
    </div>
  );
});
