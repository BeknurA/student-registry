import type { Filters, Sort, Student } from '@shared/types';

/** One collator for all comparisons: localeCompare with a locale argument looks one up on every call. */
const collator = new Intl.Collator('en');

export function selectStudents(students: Student[], filters: Filters, sort: Sort): Student[] {
  const query = filters.query.trim().toLowerCase();
  const direction = sort.descending ? -1 : 1;

  return students
    .filter(
      (student) =>
        (filters.programme === '' || student.programme === filters.programme) &&
        (filters.status === '' || student.status === filters.status) &&
        (query === '' ||
          student.name.toLowerCase().includes(query) ||
          student.id.toLowerCase().includes(query) ||
          student.group.toLowerCase().includes(query)),
    )
    .sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      return direction * (typeof x === 'number' && typeof y === 'number' ? x - y : collator.compare(String(x), String(y)));
    });
}

export interface Rank {
  place: number;
  outOf: number;
}

/** Ranks every student by GPA inside the group in one pass. Equal GPAs share a place. */
export function rankByGroup(students: Student[]): Map<string, Rank> {
  const groups = Map.groupBy(students, (student) => student.group);
  const ranks = new Map<string, Rank>();

  for (const group of groups.values()) {
    const byGpa = group.toSorted((a, b) => b.gpa - a.gpa);
    let place = 1;
    byGpa.forEach((student, i) => {
      if (i > 0 && student.gpa < byGpa[i - 1]!.gpa) place = i + 1;
      ranks.set(student.id, { place, outOf: group.length });
    });
  }
  return ranks;
}
