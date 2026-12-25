import { useEffect, useRef } from 'react';
import { Moon, Sun, X } from 'lucide-react';
export const localOnly = 'Live stock and staff sign-in are available only when the app runs locally.';
export const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export const dateLabel = (value) =>
  value
    ? new Date(value + 'T00:00:00').toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';
export function Logo() {
  return (
    <strong className="logo">
      <svg aria-hidden="true" viewBox="0 0 40 40">
        <rect width="40" height="40" rx="11" fill="#e73329" />
        <path fill="white" d="M20 9C17 13 12 17 12 22a8 8 0 1 0 16 0c0-5-5-9-8-13Z" />
      </svg>
      <span>
        LifeFlow<small>Blood Bank</small>
      </span>
    </strong>
  );
}
export function Theme({ dark, toggle }) {
  return (
    <button
      className="icon"
      aria-label={dark ? 'Light mode' : 'Dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      onClick={toggle}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}
export function Dialog({ title, close, busy, children, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    el.querySelector('input,select')?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      className={className}
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="between">
        <h2 id="dialog-title">{title}</h2>
        <button aria-label="Close" className="icon" disabled={busy} onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Badge({ value }) {
  return <span className={'badge ' + value}>{value}</span>;
}
export function Blood({ value }) {
  return <span className="blood">{value}</span>;
}
