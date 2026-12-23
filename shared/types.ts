export type Status = 'Active' | 'On leave' | 'Probation';

export interface Student {
  id: string;
  /** Surname first. */
  name: string;
  programme: string;
  group: string;
  year: number;
  gpa: number;
  /** Percent of classes attended. */
  attendance: number;
  credits: number;
  /** YYYY-MM-DD */
  enrolled: string;
  status: Status;
}

export type SortKey = 'name' | 'programme' | 'group' | 'year' | 'gpa' | 'attendance' | 'credits' | 'enrolled';

export interface Sort {
  key: SortKey;
  descending: boolean;
}

export interface Filters {
  query: string;
  programme: string;
  status: string;
}

export const COLUMNS: Array<{ key: SortKey | null; label: string; numeric?: boolean }> = [
  { key: 'name', label: 'Student' },
  { key: 'programme', label: 'Programme' },
  { key: 'group', label: 'Group' },
  { key: 'year', label: 'Year', numeric: true },
  { key: 'gpa', label: 'GPA', numeric: true },
  { key: null, label: 'Rank in group', numeric: true },
  { key: 'attendance', label: 'Attendance', numeric: true },
  { key: 'credits', label: 'Credits', numeric: true },
  { key: 'enrolled', label: 'Enrolled' },
  { key: null, label: 'Status' },
];

export const PROGRAMMES = [
  'Computer Science',
  'Cybersecurity',
  'Data Science',
  'Digital Journalism',
  'Electronics',
  'IT Management',
  'Media Technologies',
  'Software Engineering',
];

export const STATUSES: Status[] = ['Active', 'On leave', 'Probation'];
