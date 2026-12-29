const sample = `city,date,lead,forecast,actual,unit
Luma,2026-04-01,1,16,15,C
Luma,2026-04-02,1,14,16,C
Luma,2026-04-02,3,18,16,C
Luma,2026-04-03,3,19,17,C
Vela,2026-04-01,1,59,62.6,F
Vela,2026-04-02,1,59,60.8,F
Vela,2026-04-02,3,15,16,C
Vela,2026-04-03,3,18,15,C`;
function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length > 10001 || lines.shift() !== 'city,date,lead,forecast,actual,unit')
    throw Error('CSV / 10000');
  const rows = [],
    seen = new Set(),
    actuals = new Map(),
    issues = [];
  for (const [i, line] of lines.entries()) {
    const fields = line.split(',').map((f) => f.trim()),
      [city, date, d, f, a, u] = fields;
    const warn = (k) => issues.push({ line: i + 2, code: k });
    if (fields.length !== 6 || fields.some((x) => !x)) {
      warn('missing');
      continue;
    }
    if (
      !/^[\p{L}\p{N} ._'-]{1,60}$/u.test(city) ||
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      !/^\d{1,3}$/.test(d)
    ) {
      warn('invalid');
      continue;
    }
    if (!['C', 'F'].includes(u)) {
      warn('unit');
      continue;
    }
    if (![a, f].every((x) => /^[+-]?\d+(\.\d+)?$/.test(x) && Math.abs(+x) <= 1000)) {
      warn('invalid');
      continue;
    }
    const lead = Number(d),
      key = city + '|' + date,
      id = key + '|' + lead,
      conv = (x) => (u === 'C' ? +x : ((+x - 32) * 5) / 9);
    const forecast = conv(f),
      actual = conv(a);
    if (seen.has(id)) {
      warn('duplicate');
      continue;
    }
    if (actuals.has(key) && Math.abs(actuals.get(key) - actual) > 1e-6) {
      warn('conflict');
      continue;
    }
    seen.add(id);
    actuals.set(key, actual);
    rows.push({ city, date, lead, forecast, actual, error: forecast - actual });
  }
  return { rows, issues };
}
function metrics(rows) {
  if (!rows.length) return null;
  const mean = (fn) => rows.reduce((s, r) => s + fn(r.error), 0) / rows.length;
  return {
    n: rows.length,
    mae: mean(Math.abs),
    rmse: Math.sqrt(mean((x) => x * x)),
    bias: mean((x) => x),
  };
}
function group(rows) {
  const sets = new Map();
  for (const r of rows) {
    const k = r.city + ' · +' + r.lead;
    if (!sets.has(k)) sets.set(k, []);
    sets.get(k).push(r);
  }
  return [...sets]
    .map(([key, items]) => ({ key, ...metrics(items) }))
    .sort((a, b) => b.mae - a.mae);
}
if (typeof module !== 'undefined') module.exports = { sample, parseCSV, metrics, group };
