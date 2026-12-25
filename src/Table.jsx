import { useState } from 'react';
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  SearchX,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { Badge, Blood, dateLabel } from './common';
import { csv } from './metrics';
function label(c) {
  return (
    {
      id: 'ID',
      volumeMl: 'Volume (ml)',
      donationId: 'Donation',
      unitId: 'Unit',
      requestId: 'Request',
      bloodGroup: 'Group',
      expiryDate: 'Expiry',
      daysLeft: 'Days left',
    }[c] || c.replace(/[A-Z]/g, (x) => ' ' + x.toLowerCase()).replace(/^./, (x) => x.toUpperCase())
  );
}
function Cell({ col, value }) {
  if (col === 'lastDonation') return value ? dateLabel(value) : 'Never';
  if (value == null || value === '') return '—';
  if (col === 'bloodGroup') return <Blood value={value} />;
  if (['date', 'expiryDate', 'nextDue'].includes(col)) return dateLabel(value);
  if (['status', 'urgency', 'result'].includes(col)) return <Badge value={value} />;
  if (col === 'daysLeft' && value <= 3)
    return <span className="danger">{value <= 0 ? 'Expired' : value + ' d'}</span>;
  if (col === 'name' || col === 'patient' || col === 'donor') return <b>{value}</b>;
  if (col === 'id') return <span className="muted">#{value}</span>;
  return String(value);
}
export default function Table({ rows, title, action, compact = false }) {
  const [search, setSearch] = useState(''),
    [filter, setFilter] = useState(''),
    [sort, setSort] = useState(null),
    [offset, setOffset] = useState(0);
  const [participation, setParticipation] = useState('');
  const columns = Object.keys(rows[0] || {});
  const facet = ['status', 'bloodGroup', 'result', 'event', 'donorType'].find((k) => columns.includes(k));
  const filtered = rows.filter(
    (r) =>
      (!participation || (participation === 'returning' ? r.donations > 0 : r.donations === 0)) &&
      (!filter || r[facet] === filter) &&
      Object.values(r).some((v) =>
        String(v ?? '')
          .toLowerCase()
          .includes(search.toLowerCase().trim()),
      ),
  );
  if (sort)
    filtered.sort(
      (a, b) =>
        sort.dir *
        String(a[sort.col] ?? '').localeCompare(String(b[sort.col] ?? ''), 'en', { numeric: true }),
    );
  const page = Math.min(offset, Math.max(0, Math.ceil(filtered.length / 8) - 1));
  function download() {
    const url = URL.createObjectURL(
      new Blob(['\ufeff', csv(filtered, columns, label)], { type: 'text/csv;charset=utf-8' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = 'LifeFlow-' + title + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="gridbox">
      {!compact && (
        <div className="tools">
          <label className="search">
            <Search />
            <input
              aria-label={'Search ' + title}
              type="search"
              placeholder={
                title === 'Donors' ? 'Search by name, city or phone' : 'Search ' + title.toLowerCase()
              }
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setOffset(0);
              }}
            />
          </label>
          {facet && (
            <select
              aria-label={'Filter by ' + label(facet)}
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setOffset(0);
              }}
            >
              <option value="">
                {facet === 'bloodGroup' ? 'All blood groups' : 'All · ' + label(facet)}
              </option>
              {[...new Set(rows.map((r) => r[facet]))].sort().map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          )}
          {title === 'Donors' && (
            <select
              value={participation}
              aria-label="Donation history"
              onChange={(e) => {
                setParticipation(e.target.value);
                setOffset(0);
              }}
            >
              <option value="">All donors</option>
              <option value="returning">With donations</option>
              <option value="new">No donations yet</option>
            </select>
          )}
          <div className="row">
            <button onClick={download} disabled={!filtered.length}>
              <Download /> CSV
            </button>
            <button onClick={() => window.print()} disabled={!filtered.length}>
              <Printer /> Print / PDF
            </button>
          </div>
        </div>
      )}
      {!!filtered.length && (
        <div className="mobile-sort">
          <select
            aria-label={'Sort ' + title}
            value={sort?.col || ''}
            onChange={(e) => {
              setSort(e.target.value ? { col: e.target.value, dir: 1 } : null);
              setOffset(0);
            }}
          >
            <option value="">Default order</option>
            {columns.map((col) => (
              <option key={col} value={col}>
                Sort by {label(col)}
              </option>
            ))}
          </select>
          {sort && (
            <button onClick={() => setSort({ ...sort, dir: -sort.dir })}>
              {sort.dir === 1 ? 'Ascending' : 'Descending'}
            </button>
          )}
        </div>
      )}
      {!filtered.length ? (
        <div className="empty">
          <SearchX /> {rows.length ? 'No matching records.' : 'No records yet.'}
          {(search || filter || participation) && (
            <button
              onClick={() => {
                setSearch('');
                setParticipation('');
                setFilter('');
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="scroll" tabIndex={0} role="region" aria-label={title}>
          <table>
            <thead>
              <tr>
                {columns.map((col) => {
                  const current = sort?.col === col,
                    Icon = current ? (sort.dir === 1 ? ArrowUp : ArrowDown) : ArrowUpDown;
                  return (
                    <th
                      key={col}
                      aria-sort={current ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
                    >
                      <button
                        onClick={() => {
                          setSort({ col, dir: current ? -sort.dir : 1 });
                          setOffset(0);
                        }}
                      >
                        {label(col)}
                        <Icon />
                      </button>
                    </th>
                  );
                })}
                {action && <th className="end">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id} className={!compact && Math.floor(i / 8) !== page ? 'print-only' : ''}>
                  {columns.map((col) => (
                    <td key={col} data-field={label(col)}>
                      {col === 'name' && title === 'Donors' && (
                        <span className="initials" aria-hidden="true">
                          {r.name
                            .trim()
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((word) => word[0])
                            .join('')
                            .toUpperCase()}
                        </span>
                      )}
                      <Cell col={col} value={r[col]} />
                    </td>
                  ))}
                  {action && (
                    <td className="end" data-field="Actions">
                      {action(r)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!compact && filtered.length > 0 && (
        <div className="between pages">
          <small>
            {page * 8 + 1}–{Math.min(filtered.length, page * 8 + 8)} of {filtered.length} records
          </small>
          <div className="row">
            <button
              className="icon"
              aria-label="Previous page"
              disabled={!page}
              onClick={() => setOffset(page - 1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="icon"
              disabled={(page + 1) * 8 >= filtered.length}
              aria-label="Next page"
              onClick={() => setOffset(page + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
