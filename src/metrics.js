export function trend(donations, today, count) {
  const [year, month] = today.split('-').map(Number);
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(Date.UTC(year, month - count + i, 1));
    const key = day.toISOString().slice(0, 7);
    const rows = donations.filter((d) => d.date.startsWith(key));
    return {
      key,
      label: day.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }),
      count: rows.length,
      ml: rows.reduce((n, d) => n + d.volume, 0),
    };
  });
}
export function csv(rows, cols, label) {
  function field(v) {
    let s = String(v ?? '');
    if (/^[\s\u0000-\u001f]*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  }
  return [cols.map(label), ...rows.map((row) => cols.map((c) => row[c]))]
    .map((row) => row.map(field).join(','))
    .join('\r\n');
}
