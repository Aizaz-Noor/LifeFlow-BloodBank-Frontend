import { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  CalendarDays,
  Droplets,
  ChartColumn,
  HeartPulse,
  FlaskConical,
  Trash2,
  Activity,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  ChevronRight,
  X,
  PackageOpen,
  CheckCircle2,
} from 'lucide-react';
import Public from './pages/Home';
import { records } from './records';
import { Logo, Theme, dateLabel, localOnly } from './common';
import Dashboard, { Stock, Trend } from './Overview';
import Table from './Table';
import Editor, { titles } from './Editor';

const nav = [
  [
    'Workspace',
    [
      ['dashboard', 'Dashboard', LayoutDashboard],
      ['donors', 'Donors', Users],
      ['donations', 'Donations', Droplets],
      ['units', 'Inventory', PackageOpen],
      ['requests', 'Requests', ClipboardList],
      ['camps', 'Camps', CalendarDays],
    ],
  ],
  [
    'Patient care',
    [
      ['patients', 'Patients', HeartPulse],
      ['tests', 'TTI Screening', FlaskConical],
    ],
  ],
  [
    'Operations',
    [
      ['wastage', 'Wastage', Trash2],
      ['reports', 'Reports', ChartColumn],
      ['history', 'Activity', Activity],
    ],
  ],
];
const names = Object.fromEntries(nav.flatMap(([, items]) => items));
const descriptions = {
  dashboard: 'Stock, donations and requests at a glance.',
  donors: 'Explore donor profiles, contact details and giving history.',
  donations: 'Record collections and track their source.',
  units: 'Inspect individual bags, storage and expiry.',
  requests: 'Approve requests before issuing available units.',
  patients: 'Manage patient records and recurring visits.',
  tests: 'Record simulated screening results for quarantined donations.',
  wastage: 'Review discarded bags and reasons for disposal.',
  camps: 'Manage collection sites and volunteer counts.',
  reports: 'Review trends and export issue history.',
  history: 'Events from the current records, grouped by date.',
};
async function request(url, body) {
  const response = await fetch(url, {
    method: body === undefined ? 'GET' : 'POST',
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const result = await response.json().catch(() => ({}));
  // A hosted copy has no backend, so /api is simply not there.
  if (!result.error && [404, 405].includes(response.status))
    throw Object.assign(new Error(localOnly), { status: response.status });
  if (!response.ok || result.error)
    throw Object.assign(new Error(result.error || `Request failed (${response.status})`), {
      status: response.status,
    });
  return result;
}

export default function App() {
  const [data, setData] = useState(null),
    [page, setPage] = useState('dashboard'),
    [busy, setBusy] = useState(false),
    [initial, setInitial] = useState(true);
  const [dark, setDark] = useState(() => localStorage.getItem('lifeflow-dark') === 'true');
  const [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [modal, setModal] = useState(null);
  const drawer = useRef(null),
    main = useRef(null);
  const view = useMemo(() => (data ? records(data) : null), [data]);
  const theme = { dark, toggle: () => setDark(!dark) };
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('lifeflow-dark', String(dark));
  }, [dark]);
  useEffect(() => {
    let active = true;
    request('/api/snapshot')
      .then((d) => {
        if (active) setData(d);
      })
      .catch((e) => {
        if (active && e.status !== 401) setError(e.message);
      })
      .finally(() => {
        if (active) setInitial(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3400);
    return () => clearTimeout(timer);
  }, [notice]);
  function go(key) {
    drawer.current?.close();
    setPage(key);
    setError('');
    setNotice('');
    window.scrollTo(0, 0);
    main.current?.focus();
  }
  function show(next) {
    setError('');
    setNotice('');
    setModal(next);
  }
  function clear() {
    setData(null);
    setPage('dashboard');
    setModal(null);
    setNotice('');
    setError('');
  }
  async function login(body, destination = 'dashboard') {
    await request('/api/login', body);
    setData(await request('/api/snapshot'));
    history.replaceState(null, '', location.pathname + location.search);
    go(destination);
    if (['donors', 'requests'].includes(destination)) show({ type: destination });
  }
  async function save(type, body) {
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    let committed = false;
    try {
      if (type) {
        await request('/api/' + type, body);
        if (type === 'logout') {
          clear();
          return;
        }
        committed = true;
        setModal(null);
      }
      setData(await request('/api/snapshot'));
      setNotice(type ? 'Changes saved' : 'Records refreshed');
    } catch (e) {
      if (e.status === 401) {
        clear();
        setError('Session ended. Sign in again.');
      } else setError(committed ? 'Saved. Refresh to see the latest records.' : e.message);
    } finally {
      setBusy(false);
    }
  }
  if (initial)
    return (
      <div className="splash" role="status">
        <Logo />
        <span className="skeleton">Loading workspace…</span>
      </div>
    );
  if (!data)
    return (
      <>
        {error && (
          <div className="public-error" role={error === localOnly ? 'status' : 'alert'}>
            {error}
          </div>
        )}
        <Public login={login} theme={theme} />
      </>
    );
  const title = names[page];
  const navLinks = (
    <nav>
      {nav.map(([heading, items]) => (
        <section key={heading}>
          <small>{heading}</small>
          {items.map(([id, label, Icon]) => (
            <button
              key={id}
              aria-label={label}
              aria-current={page === id ? 'page' : undefined}
              onClick={() => go(id)}
            >
              <Icon />
              {label}
              {id === 'requests' && view.requests.some((r) => r.status === 'Pending') && (
                <span>{view.requests.filter((r) => r.status === 'Pending').length}</span>
              )}
            </button>
          ))}
        </section>
      ))}
    </nav>
  );
  const addType = page === 'dashboard' ? 'donations' : page;
  const actions = {
    donors: (r) => (
      <button onClick={() => show({ type: 'profile', row: data.donors.find((d) => d.id === r.id) })}>
        Profile <ChevronRight />
      </button>
    ),
    requests: (r) =>
      r.status === 'Pending' ? (
        <button disabled={busy} onClick={() => save('approve', { requestId: r.id })}>
          Approve
        </button>
      ) : r.status === 'Approved' ? (
        <button disabled={busy} className="primary" onClick={() => show({ type: 'issues', row: r })}>
          Issue units
        </button>
      ) : (
        <CheckCircle2 />
      ),
    camps: (r) => (
      <button disabled={busy} onClick={() => save('volunteer', { campId: r.id })}>
        + Volunteer
      </button>
    ),
    patients: (r) =>
      r.frequency ? <button onClick={() => show({ type: 'schedule', row: r })}>Set visit</button> : '—',
  };
  const donorStats = new Map();
  if (page === 'donors')
    for (const donation of data.donations) {
      const stat = donorStats.get(donation.donorId) || { donations: 0, lastDonation: null };
      stat.donations++;
      if (!stat.lastDonation || donation.date > stat.lastDonation) stat.lastDonation = donation.date;
      donorStats.set(donation.donorId, stat);
    }
  const donorRows =
    page === 'donors'
      ? data.donors.map(({ id, name, bloodGroup, phone, city, donorType }) => ({
          id,
          name,
          bloodGroup,
          phone,
          city,
          lastDonation: donorStats.get(id)?.lastDonation || null,
          donations: donorStats.get(id)?.donations || 0,
          donorType,
        }))
      : [];
  const rows =
    page === 'donors'
      ? donorRows
      : page === 'reports'
        ? view.issues
        : page === 'units'
          ? view.units.map((u) => ({
              ...u,
              daysLeft: ['Available', 'Expired', 'Quarantine'].includes(u.status)
                ? Math.round((Date.parse(u.expiryDate) - Date.parse(data.today)) / 86400000)
                : null,
            }))
          : view[page];
  return (
    <div className="shell">
      <aside>
        <Logo />
        {navLinks}
        <div className="operator">
          <span>{data.staff.name[0]}</span>
          <div>
            <b>{data.staff.name}</b>
            <small>Staff account</small>
          </div>
        </div>
      </aside>
      <dialog className="drawer" ref={drawer} aria-label="Navigation">
        <div className="between">
          <Logo />
          <button className="icon" aria-label="Close navigation" onClick={() => drawer.current.close()}>
            <X />
          </button>
        </div>
        {navLinks}
      </dialog>
      <div className="workspace">
        <header className="top between">
          <div className="row">
            <button
              className="icon mobile"
              aria-label="Open navigation"
              onClick={() => drawer.current.showModal()}
            >
              <Menu />
            </button>
            <span className="breadcrumb">
              LifeFlow <ChevronRight />
            </span>
            <b>{title}</b>
          </div>
          <div className="row">
            <small>
              <CalendarDays />
              {dateLabel(data.today)}
            </small>
            <button
              disabled={busy}
              onClick={() => save()}
              className="icon"
              aria-label="Refresh records"
              title="Refresh records"
            >
              <RefreshCw className={busy ? 'spin' : ''} />
            </button>
            <Theme {...theme} />
            <button className="logout" disabled={busy} onClick={() => save('logout', {})}>
              <LogOut />
              Sign out
            </button>
          </div>
        </header>
        <main ref={main} tabIndex={-1} className="content">
          <div className="between heading">
            <div>
              <h1>{page === 'donors' ? 'Donor Management' : title}</h1>
              {page === 'donors' ? (
                <p className="donorCounts">
                  {rows.length} registered{' '}
                  <span>{rows.filter((d) => d.donations > 0).length} with donations</span>
                  <span>{rows.filter((d) => !d.donations).length} awaiting first donation</span>
                </p>
              ) : (
                <p>{descriptions[page]}</p>
              )}
            </div>
            {titles[addType] && (
              <button className="primary" disabled={busy} onClick={() => show({ type: addType })}>
                <Plus />
                {titles[addType]}
              </button>
            )}
          </div>
          {error && !modal && <p role="alert">{error}</p>}
          {notice && (
            <div role="status" className="toast">
              <CheckCircle2 />
              {notice}
            </div>
          )}
          {page === 'dashboard' ? (
            <Dashboard data={data} view={view} go={go} />
          ) : (
            <>
              {page === 'units' && <Stock view={view} today={data.today} />}
              {page === 'reports' && (
                <div className="split">
                  <Trend data={data} />
                  <Stock view={view} today={data.today} />
                </div>
              )}
              {page === 'tests' && (
                <section className="panel">
                  <h2>Awaiting screening</h2>
                  <Table
                    compact
                    title="Awaiting screening"
                    rows={view.units.filter((u) => u.status === 'Quarantine')}
                  />
                </section>
              )}
              {page === 'patients' && (
                <section className="panel">
                  <h2>Thalassemia & recurring visits</h2>
                  <Table
                    compact
                    title="Recurring visits"
                    rows={view.patients
                      .filter((p) => p.frequency)
                      .sort((a, b) => (a.nextDue || '9999').localeCompare(b.nextDue || '9999'))
                      .map(({ id, name, frequency, nextDue }) => ({ id, name, frequency, nextDue }))}
                    action={actions.patients}
                  />
                </section>
              )}
              <section className={'panel register ' + (page === 'donors' ? 'donorList' : '')}>
                {page === 'reports' && <h2>Issue history</h2>}
                <Table
                  key={page}
                  title={page === 'reports' ? 'Issue history' : title}
                  rows={rows}
                  action={page === 'patients' ? null : actions[page]}
                />
              </section>
            </>
          )}
          <footer>LifeFlow · Classroom simulation · {dateLabel(data.today)}</footer>
        </main>
      </div>
      {modal && (
        <Editor
          key={modal.type}
          modal={modal}
          data={data}
          view={view}
          show={show}
          busy={busy}
          save={save}
          error={error}
        />
      )}
    </div>
  );
}
