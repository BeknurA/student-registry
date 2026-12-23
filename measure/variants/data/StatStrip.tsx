import { useMemo } from 'react';
import type { Student } from '@shared/types';

function summarize(students: Student[]) {
  let gpa = 0;
  let attendance = 0;
  let low = 0;
  for (const student of students) {
    gpa += student.gpa;
    attendance += student.attendance;
    if (student.gpa < 2) low += 1;
  }
  const count = students.length || 1;
  return { gpa: gpa / count, attendance: attendance / count, low };
}

export function StatStrip({ students, selectedCount }: { students: Student[]; selectedCount: number }) {
  const summary = useMemo(() => summarize(students), [students]);

  return (
    <dl className="stats">
      <div><dt>shown</dt><dd>{students.length.toLocaleString('en')}</dd></div>
      <div><dt>selected</dt><dd>{selectedCount.toLocaleString('en')}</dd></div>
      <div><dt>average GPA</dt><dd>{summary.gpa.toFixed(2)}</dd></div>
      <div><dt>average attendance</dt><dd>{summary.attendance.toFixed(0)}%</dd></div>
      <div><dt>GPA below 2.0</dt><dd>{summary.low.toLocaleString('en')}</dd></div>
    </dl>
  );
}
