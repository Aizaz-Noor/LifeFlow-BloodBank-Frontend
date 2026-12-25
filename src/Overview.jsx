import { useState } from 'react';
import {
  Users,
  Droplet,
  ClipboardList,
  ShieldCheck,
  ArrowRight,
  CalendarDays,
  TriangleAlert,
  Activity,
} from 'lucide-react';
import { groups, dateLabel, Blood } from './common';
import { trend } from './metrics';
import Table from './Table';

export function Stock({ view, today, go }) {
  const soon = view.stock.filter((u) => (Date.parse(u.expiryDate) - Date.parse(today)) / 86400000 <= 3);
  const empty = groups.filter((g) => !view.stock.some((u) => u.bloodGroup === g));
  return (
    <section className="panel stock">
      <div className="between">
        <h2>Blood inventory</h2>
        {go ? (
          <button className="link" onClick={() => go('units')}>
            All units <ArrowRight />
          </button>
        ) : (
          <small>{view.stock.length} available</small>
        )}
      </div>
      <div className="group-totals">
        {groups.map((g) => {
          const count = view.stock.filter((u) => u.bloodGroup === g).length;
          return (
            <div key={g}>
              <Blood value={g} />
              <strong>{count}</strong>
              <span>{count === 1 ? 'unit' : 'units'}</span>
            </div>
          );
        })}
      </div>
      {soon.length > 0 && (
        <p className="alert">
          <TriangleAlert />
          Expires within 3 days · {soon.map((u) => '#' + u.id + ' (' + u.bloodGroup + ')').join(', ')}
        </p>
      )}
      {empty.length > 0 && <p className="muted">Out of stock · {empty.join(', ')}</p>}
    </section>
  );
}
export function Trend({ data }) {
  const [range, setRange] = useState(6),
    [key, setKey] = useState('');
  const stats = trend(data.donations, data.today, range);
  const selected = stats.find((x) => x.key === key) || stats.at(-1);
  const max = Math.max(1, ...stats.map((x) => x.count));
  return (
    <section className="panel trend">
      <div className="between">
        <h2>Donation trend</h2>
        <select
          value={range}
          aria-label="Trend period"
          onChange={(e) => {
            setRange(+e.target.value);
            setKey('');
          }}
        >
          {[3, 6, 12].map((v) => (
            <option key={v} value={v}>
              {v} months
            </option>
          ))}
        </select>
      </div>
      <p aria-live="polite">
        <b>
          {selected.label} {selected.key.slice(0, 4)}
        </b>{' '}
        · {selected.count} donations · {selected.ml} ml
      </p>
      <div className="bars">
        {stats.map((s) => (
          <button
            key={s.key}
            aria-label={s.key + ' · ' + s.count + ' donations'}
            aria-pressed={selected.key === s.key}
            onClick={() => setKey(s.key)}
          >
            <b>{s.count}</b>
            <span style={{ height: (s.count / max) * 105 + 3 }} />
            <small>{s.label}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
export function Feed({ rows }) {
  return (
    <div className="feed">
      {rows.length === 0 && <p>No events recorded yet.</p>}
      {rows.map((x) => (
        <div key={x.id}>
          <Activity />
          <div>
            <b>{x.event}</b>
            <p>{x.details}</p>
          </div>
          <small>{dateLabel(x.date)}</small>
        </div>
      ))}
    </div>
  );
}
export default function Dashboard({ data, view, go }) {
  const open = view.requests.filter((x) => x.status !== 'Fulfilled');
  const stats = [
    ['Donors', data.donors.length, Users, 'donors'],
    ['Available units', view.stock.length, Droplet, 'units'],
    ['Open requests', open.length, ClipboardList, 'requests'],
    ['Awaiting screening', view.units.filter((u) => u.status === 'Quarantine').length, ShieldCheck, 'tests'],
  ];
  return (
    <>
      <div className="stats">
        {stats.map(([name, n, Icon, to]) => (
          <button key={to} aria-label={'View ' + name} onClick={() => go(to)}>
            <span>
              <Icon />
            </span>
            <div>
              {name}
              <strong>{n}</strong>
            </div>
            <ArrowRight />
          </button>
        ))}
      </div>
      <div className="split">
        <Stock view={view} today={data.today} go={go} />
        <Trend data={data} />
      </div>
      <div className="split lower">
        <section className="panel">
          <div className="between">
            <h2>Open requests</h2>
            <button className="link" onClick={() => go('requests')}>
              All requests <ArrowRight />
            </button>
          </div>
          <Table
            compact
            title="Open requests"
            rows={open
              .slice(0, 5)
              .map(({ id, hospital, bloodGroup, units, urgency }) => ({
                id,
                hospital,
                bloodGroup,
                units,
                urgency,
              }))}
          />
        </section>
        <section className="panel">
          <div className="between">
            <h2>Recent activity</h2>
            <button className="link" onClick={() => go('history')}>
              View all <ArrowRight />
            </button>
          </div>
          <Feed rows={view.history.slice(0, 4)} />
        </section>
      </div>
    </>
  );
}
