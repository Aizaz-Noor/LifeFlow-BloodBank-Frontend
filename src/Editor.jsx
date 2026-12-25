import { useState } from 'react';
import { Dialog, Blood } from './common';
import Table from './Table';
const fields = {
  'donor-contact': [
    ['phone', 'Phone', 'tel'],
    ['city', 'City', 'text'],
  ],
  schedule: [['nextDue', 'Next visit', 'date']],
  donors: [
    ['name', 'Full name', 'text'],
    ['bloodGroup', 'Blood group', 'blood'],
    ['phone', 'Phone', 'tel'],
    ['city', 'City', 'text'],
    ['gender', 'Gender', 'gender'],
    ['age', 'Age', 'number'],
    ['donorType', 'Donor type', 'donorType'],
  ],
  camps: [
    ['name', 'Camp name', 'text'],
    ['location', 'Location', 'text'],
    ['date', 'Date', 'date'],
    ['time', 'Time', 'text'],
    ['organizer', 'Organizer', 'text'],
    ['target', 'Volunteer target', 'number'],
  ],
  patients: [
    ['name', 'Patient name', 'text'],
    ['bloodGroup', 'Blood group', 'blood'],
    ['phone', 'Phone', 'tel'],
    ['city', 'City', 'text'],
    ['age', 'Age', 'number', 'patient'],
    ['guardian', 'Guardian (optional)', 'text'],
    ['frequency', 'Transfusion frequency (optional)', 'text'],
    ['nextDue', 'Next due date (optional)', 'date'],
  ],
  requests: [
    ['patientId', 'Patient', 'patient'],
    ['hospital', 'Hospital', 'text'],
    ['units', 'Units', 'number'],
    ['urgency', 'Urgency', 'urgency'],
  ],
  donations: [
    ['donorId', 'Donor', 'donor'],
    ['campId', 'Camp (optional)', 'camp'],
    ['volume', 'Volume (ml)', 'number'],
    ['expiryDate', 'Unit expiry date', 'date'],
    ['location', 'Storage location', 'text'],
  ],
  tests: [
    ['donationId', 'Donation', 'donation'],
    ['result', 'Result', 'result'],
  ],
  wastage: [
    ['unitId', 'Unit', 'unit'],
    ['reason', 'Reason', 'text'],
  ],
};
const options = {
  blood: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
  gender: ['Female', 'Male', 'Other'],
  donorType: ['Voluntary', 'Replacement', 'Paid'],
  urgency: ['Normal', 'Critical'],
  result: ['Pass', 'Fail'],
};
export const titles = {
  donors: 'Add donor',
  camps: 'Schedule camp',
  patients: 'Register patient',
  requests: 'Create request',
  donations: 'Record donation',
  tests: 'Record TTI panel',
  wastage: 'Record wastage',
};
function FormField({ item, data, setData, snapshot }) {
  const [key, label, type] = item;
  let choices = options[type];
  if (type === 'patient') choices = snapshot.patients.map((x) => [x.id, `${x.name} · ${x.bloodGroup}`]);
  if (type === 'donor') choices = snapshot.donors.map((x) => [x.id, `${x.name} · ${x.bloodGroup}`]);
  if (type === 'camp') choices = snapshot.camps.map((x) => [x.id, x.name]);
  if (type === 'donation') {
    const tested = new Set(snapshot.tests.map((x) => x.donationId));
    const quarantineDonationIds = new Set(
      snapshot.units.filter((x) => x.status === 'Quarantine').map((x) => x.donationId),
    );
    choices = snapshot.donations
      .filter((x) => !tested.has(x.id) && quarantineDonationIds.has(x.id))
      .map((x) => [x.id, `Donation #${x.id}`]);
  }
  if (type === 'unit')
    choices = snapshot.units
      .filter((x) => ['Available', 'Rejected', 'Quarantine'].includes(x.status))
      .map((x) => [x.id, `Unit #${x.id} · ${x.bloodGroup} · ${x.status}`]);
  return (
    <label className="lf-field">
      <span>{label}</span>
      {choices ? (
        <select
          required={!['camp'].includes(type) && !item[0].startsWith('camp')}
          value={data[key] ?? ''}
          onChange={(e) => setData({ ...data, [key]: e.target.value })}
        >
          <option value="">Select…</option>
          {choices.map((choice) =>
            Array.isArray(choice) ? (
              <option key={choice[0]} value={choice[0]}>
                {choice[1]}
              </option>
            ) : (
              <option key={choice}>{choice}</option>
            ),
          )}
        </select>
      ) : (
        <input
          maxLength={{ phone: 30, city: 80, location: 100, name: 100, reason: 120, hospital: 120 }[key]}
          max={{ age: 120, volume: 1000, units: 50, target: 100000 }[key]}
          required={!label.includes('optional')}
          type={type}
          min={
            key === 'date'
              ? snapshot.today
              : key === 'expiryDate'
                ? new Date(Date.parse(snapshot.today) + 86400000).toISOString().slice(0, 10)
                : type === 'number'
                  ? key === 'age' && item[3] === 'patient'
                    ? 0
                    : 1
                  : undefined
          }
          value={data[key] ?? ''}
          onChange={(e) => setData({ ...data, [key]: e.target.value })}
        />
      )}
    </label>
  );
}

export default function Editor({ modal, show, data, view, busy, save, error }) {
  const { type, row } = modal;
  const [values, setValues] = useState(() => {
    if (type === 'donor-contact') return { donorId: row.id, phone: row.phone, city: row.city };
    if (type === 'schedule') return { patientId: row.id, nextDue: row.nextDue };
    if (type === 'issues') return { requestId: row.id };
    if (type === 'patients') return {};
    return {};
  });
  const close = () => show(null);
  const title =
    titles[type] ||
    {
      'donor-contact': 'Edit donor contact',
      profile: 'Donor profile',
      schedule: 'Update next visit',
      issues: 'Confirm issue',
    }[type];
  const history =
    type === 'profile'
      ? view.donations.filter((d) => data.donations.some((x) => x.id === d.id && x.donorId === row.id))
      : [];
  const [confirm, setConfirm] = useState(false);
  return (
    <Dialog className={type === 'profile' ? 'profile' : ''} title={title} close={close} busy={busy}>
      {type === 'profile' ? (
        <>
          <div className="identity">
            <span className="initials" aria-hidden="true">
              {row.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((word) => word[0])
                .join('')
                .toUpperCase()}
            </span>
            <Blood value={row.bloodGroup} />
            <div>
              <h3>{row.name}</h3>
              <p>
                #{row.id} · {row.age} years · {row.gender} · {row.donorType}
              </p>
            </div>
          </div>
          <dl className="facts">
            <div>
              <dt>City</dt>
              <dd>{row.city}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{row.phone}</dd>
            </div>
            <div>
              <dt>Collected volume</dt>
              <dd>{history.reduce((sum, r) => sum + r.volumeMl, 0)} ml</dd>
            </div>
          </dl>
          <h3>Donation history ({history.length})</h3>
          <Table
            compact
            title="Donation history"
            rows={history.map(({ id, date, camp, volumeMl }) => ({ id, date, camp, volumeMl }))}
          />
          <div className="form-end">
            <button onClick={close}>Close</button>
            <button className="primary" onClick={() => show({ type: 'donor-contact', row })}>
              Edit contact
            </button>
          </div>
        </>
      ) : (
        <form
          className="lf-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (type === 'wastage' && !confirm) {
              setConfirm(true);
              return;
            }
            save(type, values);
          }}
        >
          {type === 'issues' && (
            <p>
              Issue {row.units} {row.bloodGroup} {row.units === 1 ? 'unit' : 'units'} for {row.patient} at{' '}
              {row.hospital}? This fulfills request #{row.id} and removes the bags from available stock.
            </p>
          )}
          {type === 'camps' && (
            <p>Upcoming camps appear on the public page. Use a public venue and organizer name.</p>
          )}
          {type === 'tests' && (
            <p>Record one simulated screening result per donation. This action is final.</p>
          )}
          {type === 'donor-contact' && (
            <p>
              {row.name} · Donor #{row.id}
            </p>
          )}
          {type === 'schedule' && (
            <p>
              {row.name} · {row.frequency}
            </p>
          )}
          {confirm ? (
            <p>
              Discard unit #{values.unitId} for “{values.reason}”? It will no longer be available.
            </p>
          ) : (
            <div className="fields">
              {fields[type]?.map((item) => (
                <FormField key={item[0]} item={item} data={values} setData={setValues} snapshot={data} />
              ))}
            </div>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="form-end">
            <button type="button" disabled={busy} onClick={confirm ? () => setConfirm(false) : close}>
              {confirm ? 'Back' : 'Cancel'}
            </button>
            <button className="primary" disabled={busy}>
              {busy
                ? 'Saving…'
                : type === 'issues'
                  ? 'Confirm issue'
                  : confirm
                    ? 'Confirm discard'
                    : type === 'wastage'
                      ? 'Review discard'
                      : 'Save'}
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
