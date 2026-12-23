// Guards the optimization itself: a new inline callback or object would break it silently.
import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import type { Student } from '@shared/types';
import { StudentsPage as InitialPage } from '../initial/src/StudentsPage';
import { StudentsPage as OptimizedPage } from '../optimized/src/StudentsPage';

const data: Student[] = JSON.parse(readFileSync('public/students-2000.json', 'utf8'));

/** Only a row reads `credits`, once per render, so reads of it count row renders. */
function withCounter(source: Student[]) {
  const counter = { rows: 0 };
  const students = source.map((student) =>
    Object.defineProperty({ ...student }, 'credits', {
      get: () => {
        counter.rows += 1;
        return student.credits;
      },
    }),
  );
  return { students, counter };
}

async function rowsRenderedByOneTick(Page: typeof InitialPage, source: Student[]) {
  const { students, counter } = withCounter(source);
  render(<Page students={students} />);
  counter.rows = 0;
  await userEvent.click(screen.getAllByRole('checkbox')[3]!);
  return counter.rows;
}

it('keeps only the rows near the view in the DOM', () => {
  render(<OptimizedPage students={data} />);
  expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '2001');
  expect(screen.getAllByRole('row').length).toBeLessThan(60);
});

it('renders every row again after one tick in the initial version', async () => {
  expect(await rowsRenderedByOneTick(InitialPage, data.slice(0, 200))).toBe(200);
});

it('renders one row again after one tick in the optimized version', async () => {
  expect(await rowsRenderedByOneTick(OptimizedPage, data)).toBe(1);
});
