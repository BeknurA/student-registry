// The same scenarios run against both versions: optimization must not change behaviour.
import { readFileSync } from 'node:fs';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Student } from '@shared/types';
import { App as InitialApp } from '../initial/src/App';
import { App as OptimizedApp } from '../optimized/src/App';

const all: Student[] = JSON.parse(readFileSync('public/students-2000.json', 'utf8'));
// One group of 25, small enough for the virtual list to show in full.
const students = all.slice(0, 25).map((student, i) => ({ ...student, programme: i < 5 ? 'Data Science' : student.programme }));

function stubServer(response: Partial<Response>) {
  vi.stubGlobal('fetch', vi.fn(async () => response));
}

async function open(App: typeof InitialApp) {
  render(<MemoryRouter><App /></MemoryRouter>);
  const table = await screen.findByRole('table');
  return {
    user: userEvent.setup(),
    names: () => within(table).queryAllByRole('checkbox').map((box) => box.getAttribute('aria-label')!.replace('Select ', '')),
    cells: (name: string) => within(within(table).getByRole('checkbox', { name: `Select ${name}` }).closest<HTMLElement>('[role=row]')!).getAllByRole('cell').map((cell) => cell.textContent),
  };
}

const stat = (label: string) => screen.getByText(label).nextSibling?.textContent;

describe.each([['initial', InitialApp], ['optimized', OptimizedApp]])('%s version', (_, App) => {
  beforeEach(() => stubServer({ ok: true, json: async () => students }));

  it('lists students by name and shows every value', async () => {
    const { names, cells } = await open(App);
    expect(names()).toEqual(students.map((s) => s.name).toSorted((a, b) => a.localeCompare(b, 'en')));

    const best = students.toSorted((a, b) => b.gpa - a.gpa)[0]!;
    expect(cells(best.name)).toEqual([
      '', `${best.name}${best.id}`, best.programme, best.group, '1', best.gpa.toFixed(2), '1 of 25', `${best.attendance}%`,
      String(best.credits), expect.stringMatching(/^\d+ Aug 2026$/), best.status,
    ]);
  });

  it('searches by name, ID and group, and says when nothing matches', async () => {
    const { user, names } = await open(App);
    const search = screen.getByRole('searchbox');
    await user.type(search, students[3]!.id.toLowerCase());
    expect(names()).toEqual([students[3]!.name]);
    expect(stat('shown')).toBe('1');

    await user.clear(search);
    await user.type(search, 'no such student');
    expect(names()).toEqual([]);
    expect(screen.getByText('No students match these filters.')).toBeInTheDocument();
  });

  it('filters by programme and updates the totals', async () => {
    const { user, names } = await open(App);
    await user.selectOptions(screen.getByLabelText('Programme'), 'Data Science');
    expect(names()).toHaveLength(5);
    const mean = students.slice(0, 5).reduce((sum, s) => sum + s.gpa, 0) / 5;
    expect(stat('average GPA')).toBe(mean.toFixed(2));
  });

  it('sorts by a number and reverses on the second click', async () => {
    const { user, names } = await open(App);
    const gpa = (name: string) => students.find((s) => s.name === name)!.gpa;
    await user.click(screen.getByRole('button', { name: 'GPA' }));
    expect(names().map(gpa)).toEqual(students.map((s) => s.gpa).toSorted((a, b) => a - b));
    await user.click(screen.getByRole('button', { name: 'GPA' }));
    expect(names().map(gpa)).toEqual(students.map((s) => s.gpa).toSorted((a, b) => b - a));
    expect(screen.getByRole('columnheader', { name: 'GPA' })).toHaveAttribute('aria-sort', 'descending');
  });

  it('keeps the selection while the list is filtered', async () => {
    const { user } = await open(App);
    const name = `Select ${students[0]!.name}`;
    await user.click(screen.getByRole('checkbox', { name }));
    await user.type(screen.getByRole('searchbox'), 'zzz');
    await user.clear(screen.getByRole('searchbox'));
    expect(screen.getByRole('checkbox', { name })).toBeChecked();
    expect(stat('selected')).toBe('1');
  });

  it('opens the analytics page', async () => {
    const { user } = await open(App);
    await user.click(screen.getByRole('link', { name: 'Analytics' }));
    expect(await screen.findByRole('heading', { name: 'Students by GPA' })).toBeInTheDocument();
  });

  it('explains a failed load', async () => {
    stubServer({ ok: false, status: 503 });
    render(<MemoryRouter><App /></MemoryRouter>);
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });
});
