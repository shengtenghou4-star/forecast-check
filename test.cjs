const a = require('node:assert/strict'),
  { sample, parseCSV, metrics, group } = require('./core.js');
const { rows, issues } = parseCSV(
  sample +
    '\nLuma,2026-04-01,1,15,15,C\nX,2026-02-29,1,1,1,C\nX,2026-01-02,1,1,,C\nX,2026-01-02,1,1,1,K\nLuma,2026-04-01,3,14,13,C',
);
a.deepEqual(
  issues.map((x) => x.code),
  ['duplicate', 'invalid', 'missing', 'unit', 'conflict'],
);
a.equal(rows.length, 8);
a.equal(group(rows).length, 4);
a.ok(Math.abs(rows[4].error + 2) < 1e-9);
a.deepEqual(metrics(rows.slice(0, 2)), { mae: 1.5, bias: -0.5, n: 2, rmse: Math.sqrt(2.5) });
a.equal(metrics([]), null);
a.throws(() => parseCSV('a,b'));
