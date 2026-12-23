import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { Student } from '@shared/types';
import { rankByGroup } from '../optimized/src/selectStudents';

it('ranks 2,000 students exactly as the initial formula does', () => {
  const students: Student[] = JSON.parse(readFileSync('public/students-2000.json', 'utf8'));
  const ranks = rankByGroup(students);
  for (const student of students) {
    const group = students.filter((other) => other.group === student.group);
    expect(ranks.get(student.id)).toEqual({
      place: group.filter((other) => other.gpa > student.gpa).length + 1,
      outOf: group.length,
    });
  }
});
