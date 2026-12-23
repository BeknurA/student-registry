import { useEffect, useState } from 'react';
import type { Student } from './types';

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; students: Student[] };

/** `?rows=2000` or `?rows=10000` switches the data set; measurements use it to test other sizes. */
function dataUrl(): string {
  const rows = new URLSearchParams(window.location.search).get('rows');
  return `/students-${rows === '2000' || rows === '10000' ? rows : '5000'}.json`;
}

export function useStudents(): State {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    fetch(dataUrl(), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<Student[]>;
      })
      .then((students) => setState({ status: 'ready', students }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' });
      });
    return () => controller.abort();
  }, []);

  return state;
}
