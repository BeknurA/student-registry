import type { Student } from '@shared/types';

export function StatStrip({ students, selectedCount }: { students: Student[]; selectedCount: number }) {
  const average = (values: number[]) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0);

  return (
    <dl className="stats">
      <div><dt>shown</dt><dd>{students.length.toLocaleString('en')}</dd></div>
      <div><dt>selected</dt><dd>{selectedCount.toLocaleString('en')}</dd></div>
      <div><dt>average GPA</dt><dd>{average(students.map((student) => student.gpa)).toFixed(2)}</dd></div>
      <div><dt>average attendance</dt><dd>{average(students.map((student) => student.attendance)).toFixed(0)}%</dd></div>
      <div><dt>GPA below 2.0</dt><dd>{students.filter((student) => student.gpa < 2).length.toLocaleString('en')}</dd></div>
    </dl>
  );
}
