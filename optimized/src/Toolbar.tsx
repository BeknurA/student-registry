import { memo, useState } from 'react';
import { PROGRAMMES, STATUSES, type Filters, type Student } from '@shared/types';

interface ToolbarProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  exported: Student[];
}

export const Toolbar = memo(function Toolbar({ filters, onChange, exported }: ToolbarProps) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');

  const handleExport = async () => {
    setState('busy');
    try {
      // The spreadsheet library is the largest dependency and most visits never use it.
      const { exportToExcel } = await import('./exportToExcel');
      await exportToExcel(exported);
      setState('idle');
    } catch {
      setState('failed');
    }
  };

  return (
    <div className="toolbar">
      <input
        type="search"
        placeholder="Name, ID or group"
        aria-label="Search students"
        value={filters.query}
        onChange={(event) => onChange({ ...filters, query: event.target.value })}
      />
      <select aria-label="Programme" value={filters.programme} onChange={(event) => onChange({ ...filters, programme: event.target.value })}>
        <option value="">All programmes</option>
        {PROGRAMMES.map((programme) => <option key={programme}>{programme}</option>)}
      </select>
      <select aria-label="Status" value={filters.status} onChange={(event) => onChange({ ...filters, status: event.target.value })}>
        <option value="">Any status</option>
        {STATUSES.map((status) => <option key={status}>{status}</option>)}
      </select>
      <button type="button" disabled={state === 'busy' || exported.length === 0} onClick={handleExport}>
        {state === 'busy' ? 'Exporting…' : 'Export to Excel'}
      </button>
      {state === 'failed' && <span role="alert">The file was not created. Try again.</span>}
    </div>
  );
});
