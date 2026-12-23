import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';
import { App } from '../optimized/src/App';

vi.mock('../optimized/src/AnalyticsPage', () => {
  throw new Error('the file did not arrive');
});

it('explains a page that failed to load and keeps the rest of the application', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const students = JSON.parse(readFileSync('public/students-2000.json', 'utf8')).slice(0, 25);
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => students })));
  render(<MemoryRouter><App /></MemoryRouter>);
  await screen.findByRole('table');

  await userEvent.click(screen.getByRole('link', { name: 'Analytics' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('could not be opened');

  await userEvent.click(screen.getByRole('link', { name: 'Students' }));
  expect(await screen.findByRole('table')).toBeInTheDocument();
});
