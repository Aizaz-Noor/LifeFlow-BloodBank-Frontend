import assert from 'node:assert/strict';
import { trend, csv } from '../src/metrics.js';
const series = trend(
  [
    { date: '2025-12-04', volume: 330 },
    { date: '2026-02-02', volume: 400 },
    { date: '2026-02-04', volume: 450 },
  ],
  '2026-02-28',
  3,
);
assert.deepEqual(
  series.map((x) => [x.key, x.count, x.ml]),
  [
    ['2025-12', 1, 330],
    ['2026-01', 0, 0],
    ['2026-02', 2, 850],
  ],
);
assert.equal(
  csv([{ a: '=1+2', b: 'a,"b"\nc' }], ['a', 'b'], (s) => s),
  '"a","b"\r\n"\'=1+2","a,""b""\nc"',
);
console.log('PASS trend month boundaries, zero months, volume, CSV quoting and formula neutralization');
