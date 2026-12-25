import { useState, useEffect, useRef } from 'react';
import { Logo, Theme, groups, dateLabel, Dialog } from '../common';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Menu,
  X,
  MapPin,
  Mail,
  CalendarDays,
  Droplet,
  Heart,
  RefreshCw,
  Eye,
  EyeOff,
  LockKeyhole,
  ChevronDown,
  Clock3,
} from 'lucide-react';
import './community.css';

const contact = 'aizaznoorkhuwaja@gmail.com';
const repo = 'https://github.com/Aizaz-Noor/LifeFlow-BloodBank-Frontend';
const links = [
  ['home', 'Home'],
  ['about', 'About Us'],
  ['donors', 'Donors'],
  ['contact', 'Contact'],
];

function useDirectory(route) {
  const [rows, setRows] = useState(null),
    [error, setError] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    setRows(null);
    setError(false);
    fetch('/api/' + route, { signal: abort.signal })
      .then((res) => {
        if (!res.ok) throw Error(res.status === 404 ? 'local' : 'failed');
        return res.json();
      })
      .then((data) => {
        if (!abort.signal.aborted) setRows(data);
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.message === 'local' ? 'local' : 'failed');
      });
    return () => abort.abort();
  }, [route, version]);
  return { rows, error, refresh: () => setVersion((v) => v + 1) };
}
function Contact() {
  const [draft, setDraft] = useState('');
  return (
    <section id="contact" className="section soft">
      <div className="bound duo">
        <div>
          <h2>Contact us</h2>
          <p>Questions about LifeFlow or the project? Get in touch with the developer.</p>
          <address>
            <a href={'mailto:' + contact}>
              <Mail />
              {contact}
            </a>
            <a href={repo} target="_blank" rel="noreferrer">
              LifeFlow on GitHub <ArrowRight />
            </a>
          </address>
          <p className="note">
            LifeFlow is a student project. It cannot arrange a donation or supply blood. Please leave medical
            and personal details out of your message.
          </p>
        </div>
        <form
          onChange={() => setDraft('')}
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            setDraft(
              'mailto:' +
                contact +
                '?subject=' +
                encodeURIComponent('LifeFlow — ' + f.get('subject')) +
                '&body=' +
                encodeURIComponent(f.get('message')),
            );
          }}
        >
          <h3>Send a message</h3>
          <label>
            Subject
            <input required name="subject" maxLength={90} placeholder="What would you like to ask?" />
          </label>
          <label>
            Message
            <textarea required name="message" maxLength={800} rows={4} />
          </label>
          {draft ? (
            <div className="draft" role="status">
              <a href={draft} className="primary">
                Open email app <ArrowRight />
              </a>
              <small>Review and send from your email app.</small>
            </div>
          ) : (
            <button className="primary">
              Prepare email <Mail />
            </button>
          )}
        </form>
      </div>
    </section>
  );
}
export default function Public({ theme, login }) {
  const [signing, setSigning] = useState(''),
    [active, setActive] = useState('home'),
    [popup, setPopup] = useState('');
  const stock = useDirectory('inventory'),
    camps = useDirectory('camps');
  const drawer = useRef(null);
  const total = stock.rows?.reduce((sum, r) => sum + r.available, 0);
  useEffect(() => {
    if (signing) return;
    function update() {
      let id = 'home';
      for (const section of document.querySelectorAll('[data-nav]'))
        if (section.getBoundingClientRect().top <= 125) id = section.dataset.nav;
      if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3) id = 'contact';
      setActive(id);
    }
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [signing]);
  function signIn(target = 'dashboard') {
    setPopup('');
    drawer.current?.close();
    setSigning(target);
    window.scrollTo(0, 0);
  }
  if (signing)
    return <Login theme={theme} login={(values) => login(values, signing)} back={() => setSigning('')} />;
  const nav = (
    <nav aria-label="Main">
      {links.map(([id, name]) => (
        <a
          key={id}
          aria-current={active === id ? 'location' : undefined}
          href={'#' + id}
          onClick={() => drawer.current?.close()}
        >
          {name}
        </a>
      ))}
    </nav>
  );
  const donate = (
    <a href="#donors" className="become" onClick={() => drawer.current?.close()}>
      Become a Donor <Heart fill="currentColor" />
    </a>
  );
  return (
    <div className="community" id="home">
      <div className="contactbar">
        <div className="bound between">
          <div className="row">
            <a href="#camps">
              <MapPin />
              Donation camps in Pakistan
            </a>
            <a href="#contact">
              <Mail />
              Contact us
            </a>
          </div>
          <span>Student project · Simulated blood bank</span>
        </div>
      </div>
      <header>
        <div className="bound between">
          <a href="#home" aria-label="LifeFlow home">
            <Logo />
          </a>
          {nav}
          <div className="row">
            <Theme {...theme} />
            <button onClick={() => signIn()}>Staff Login</button>
            {donate}
            <button aria-label="Open menu" className="icon menu" onClick={() => drawer.current.showModal()}>
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <dialog className="drawer" aria-label="Site navigation" ref={drawer}>
        <div className="between">
          <Logo />
          <button className="icon" aria-label="Close menu" onClick={() => drawer.current.close()}>
            <X />
          </button>
        </div>
        {nav}
        {donate}
      </dialog>
      <main>
        <section className="lead" data-nav="home">
          <div className="intro">
            <h1>
              Donate Blood.
              <br />
              <em>Save Lives.</em>
            </h1>
            <p>
              Every donation starts with someone showing up. Find a camp in Pakistan or check which blood
              groups are available today.
            </p>
            <div className="row">
              <a href="#camps" className="primary">
                Donate Blood Now
              </a>
              <button onClick={() => setPopup('request')}>Request Blood</button>
            </div>
          </div>
          <img src="/hero-donor.png" alt="A donor giving blood at a collection centre" />
        </section>
        <div className="summary">
          <div className="bound">
            <a href="#stock">
              <strong>{total ?? '—'}</strong>
              <span>Units available</span>
            </a>
            <a href="#stock">
              <strong>{stock.rows?.filter((r) => r.available > 0).length ?? '—'} / 8</strong>
              <span>Blood groups in stock</span>
            </a>
            <a href="#camps">
              <strong>{camps.rows?.length ?? '—'}</strong>
              <span>Upcoming camps</span>
            </a>
          </div>
        </div>
        <section id="donors" data-nav="donors" className="section bound">
          <div className="between sectionhead">
            <h2>How to donate blood</h2>
            <a href="#camps">
              View camp dates <ArrowRight />
            </a>
          </div>
          <ol className="steps">
            <li>
              <h3>Choose a camp</h3>
              <p>Check the venue, date and time for a donation drive near you.</p>
            </li>
            <li>
              <h3>Register with staff</h3>
              <p>At the desk, staff look up an existing donor or create a new record.</p>
            </li>
            <li>
              <h3>Record the donation</h3>
              <p>The team links each bag to its donation and tracks it through screening.</p>
            </li>
          </ol>
        </section>
        <section id="camps" className="bound camps" data-nav="donors">
          <h2>Upcoming donation camps</h2>
          {camps.error === 'local' ? (
            <p>The camp schedule is available only when the app runs locally.</p>
          ) : camps.error ? (
            <button onClick={camps.refresh}>Retry camp schedule</button>
          ) : !camps.rows ? (
            <p role="status">Loading camps…</p>
          ) : !camps.rows.length ? (
            <p>No upcoming camps scheduled.</p>
          ) : (
            camps.rows.map((c, i) => (
              <article key={i}>
                <strong>
                  <CalendarDays />
                  {dateLabel(c.date)}
                </strong>
                <div>
                  <h3>{c.name}</h3>
                  <p>{c.organizer}</p>
                </div>
                <span>
                  <MapPin />
                  {c.location}
                </span>
                <span>
                  <Clock3 />
                  {c.time}
                </span>
              </article>
            ))
          )}
          <button className="link" onClick={() => signIn('donors')}>
            Staff donor registration <ArrowRight />
          </button>
        </section>
        <section id="stock" data-nav="donors" className="section soft stock-preview">
          <div className="bound">
            <div className="between sectionhead">
              <div>
                <h2>Blood availability</h2>
                <p>Screened, unexpired units in the demo inventory.</p>
              </div>
              <button onClick={stock.refresh} disabled={!stock.error && !stock.rows}>
                <RefreshCw />
                Refresh
              </button>
            </div>
            {stock.error === 'local' ? (
              <p>Live stock is available only when the app runs locally.</p>
            ) : stock.error ? (
              <p role="alert">Inventory unavailable. Refresh to retry.</p>
            ) : !stock.rows ? (
              <p role="status">Loading stock…</p>
            ) : (
              <ul>
                {groups.map((g) => {
                  const n = stock.rows.find((r) => r.bloodGroup === g)?.available || 0;
                  return (
                    <li key={g}>
                      <b>
                        <Droplet fill={n ? 'currentColor' : 'none'} />
                        {g}
                      </b>
                      <span>{n ? n + ' ' + (n === 1 ? 'unit' : 'units') : 'No stock'}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
        <section id="about" data-nav="about" className="bound section duo">
          <div>
            <h2>About LifeFlow</h2>
            <p>
              LifeFlow began as a student project in Pakistan. It follows a blood donation from the camp where
              it was collected to the hospital request it helps fill.
            </p>
            <p>
              Each bag has its own record. When staff issue or discard a bag, the available count changes here
              too.
            </p>
            <button className="link" onClick={() => signIn()}>
              Staff portal <ArrowRight />
            </button>
          </div>
          <div className="questions">
            <h3>Common questions</h3>
            {[
              [
                'Can I register online?',
                'Staff manage registration in this demo. The public camp list shows where and when each simulated drive takes place.',
              ],
              [
                'What does “available” mean?',
                'The demo counts a bag only after a passing screening result, before its expiry date and while it remains in stock.',
              ],
              [
                'How does LifeFlow track recurring visits?',
                'Staff can record the next visit and transfusion frequency for a patient, including someone with thalassemia.',
              ],
              [
                'Who can see donor details?',
                'Only signed-in staff can open the donor registry. The public page shows group totals and camp schedules.',
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <div data-nav="contact">
          <Contact />
        </div>
      </main>
      <footer>
        <div className="bound">
          <div>
            <Logo />
            <p>
              Blood bank management
              <br />
              Karachi, Pakistan
            </p>
          </div>
          <div>
            <b>LifeFlow</b>
            {links.map(([id, name]) => (
              <a key={id} href={'#' + id}>
                {name}
              </a>
            ))}
          </div>
          <div>
            <b>Services</b>
            <a href="#stock">Blood availability</a>
            <a href="#camps">Donation camps</a>
            <button onClick={() => setPopup('request')}>Request blood</button>
          </div>
          <a href="#home">
            Back to top <ArrowUp />
          </a>
        </div>
      </footer>
      {popup && (
        <Dialog title="Request blood" close={() => setPopup('')}>
          <p>
            LifeFlow uses fictional records. Only signed-in staff can create a request for a registered
            patient.
          </p>
          <div className="form-end">
            <a href="#stock" onClick={() => setPopup('')}>
              Check stock
            </a>
            <button className="primary" onClick={() => signIn('requests')}>
              Staff login <ArrowRight />
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
function Login({ login, back, theme }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [show, setShow] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      await login(values);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="signin">
      <div className="loginpane">
        <div className="between">
          <button onClick={back}>
            <ArrowLeft />
            Home
          </button>
          <Theme {...theme} />
        </div>
        <form onSubmit={submit}>
          <Logo />
          <h1>Staff sign in</h1>
          <p>Access your blood bank workspace.</p>
          <label>
            Email address
            <input
              name="email"
              type="email"
              autoComplete="username"
              defaultValue="admin@lifeflow.local"
              required
            />
          </label>
          <label htmlFor="password">Password</label>
          <div className="password">
            <input
              id="password"
              name="password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              required
            />
            <button
              className="icon"
              type="button"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
            <ArrowRight />
          </button>
          <small>
            <LockKeyhole />
            Authorized staff only · Classroom simulation
          </small>
        </form>
      </div>
      <div className="loginphoto">
        <img src="/hero-donor.png" alt="" />
        <h2>
          From each donation
          <br />
          to every request.
        </h2>
      </div>
    </main>
  );
}
