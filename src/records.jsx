// Presentation only. The API independently checks every stock transition.
export function records(data) {
  const byId = (rows) => new Map(rows.map((row) => [row.id, row.name]));
  const patients = byId(data.patients);
  const donors = byId(data.donors);
  const camps = byId(data.camps);
  const available = new Set(data.tests.filter((t) => t.result === 'Pass').map((t) => t.donationId));
  const units = data.units.map((u) => ({
    ...u,
    status:
      u.status === 'Available'
        ? u.expiryDate <= data.today
          ? 'Expired'
          : available.has(u.donationId)
            ? 'Available'
            : 'Hold'
        : u.status,
  }));
  const stock = units.filter((u) => u.status === 'Available');
  const requests = data.requests.map((r) => ({
    id: r.id,
    patient: patients.get(r.patientId),
    hospital: r.hospital,
    bloodGroup: r.bloodGroup,
    units: r.units,
    urgency: r.urgency,
    date: r.date,
    status: r.status,
  }));
  const history = [
    ...data.donations.map((d) => ({
      id: 'D' + d.id,
      date: d.date,
      event: 'Donation',
      details: donors.get(d.donorId) + ' · ' + d.volume + ' ml',
    })),
    ...data.tests.map((t) => ({
      id: 'T' + t.id,
      date: t.date,
      event: 'Screening',
      details: 'Donation #' + t.donationId + ' · ' + t.result,
    })),
    ...requests.map((r) => ({
      id: 'R' + r.id,
      date: r.date,
      event: 'Request',
      details: r.hospital + ' · ' + r.status,
    })),
    ...data.issues.map((i) => ({
      id: 'I' + i.id,
      date: i.date,
      event: 'Issued',
      details: 'Unit #' + i.unitId + ' · Request #' + i.requestId,
    })),
    ...data.wastage.map((w) => ({
      id: 'W' + w.id,
      date: w.date,
      event: 'Discarded',
      details: 'Unit #' + w.unitId + ' · ' + w.reason,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  return {
    donors: data.donors,
    patients: data.patients,
    camps: data.camps,
    requests,
    units,
    stock,
    history,
    donations: data.donations.map((d) => ({
      id: d.id,
      donor: donors.get(d.donorId),
      camp: camps.get(d.campId) || 'Walk-in',
      date: d.date,
      volumeMl: d.volume,
    })),
    tests: data.tests.map((t) => ({
      id: t.id,
      donationId: t.donationId,
      date: t.date,
      panel: t.panel,
      result: t.result,
    })),
    wastage: data.wastage.map((w) => ({ id: w.id, unitId: w.unitId, date: w.date, reason: w.reason })),
    issues: data.issues.map((i) => ({ id: i.id, requestId: i.requestId, unitId: i.unitId, date: i.date })),
  };
}
