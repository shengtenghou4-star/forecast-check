let source = sample,
  data = parseCSV(sample),
  city = '',
  lead = '';
const fixed = (x) => x.toFixed(2);
function inspect(s) {
  source = s;
  data = null;
  city = lead = '';
  render();
  try {
    data = parseCSV(s);
    count();
    render();
  } catch (e) {
    error(e);
  }
}
function render() {
  $main.innerHTML =
    head() +
    '<div class="grid"><article>' +
    editor('CSV', source, 'CSV · °C / °F') +
    '<div class="actions">' +
    btn('run', L('run'), 'primary') +
    btn('demo', L('demo')) +
    '</div><small>' +
    L('note') +
    '</small></article><article id="out"></article></div>';
  fileInput(inspect);
  editable((s) => {
    source = s;
    data = null;
  });
  bind('demo', () => inspect(sample));
  bind('run', () => inspect(source));
  if (!data) {
    $('#out').textContent = L('edit');
    return;
  }
  const { rows, issues } = data;
  const options = (k) => [
    ['', L(k) + ' · ' + L('all')],
    ...[...new Set(rows.map((r) => String(r[k])))]
      .sort((a, b) => (k === 'lead' ? a - b : a.localeCompare(b)))
      .map((x) => [x, k === 'lead' ? '+' + x : x]),
  ];
  const selected = rows.filter(
    (r) => (!city || r.city === city) && (!lead || String(r.lead) === lead),
  );
  const stats = metrics(selected),
    groups = group(selected),
    max = groups[0]?.mae || 1;
  $('#out').innerHTML =
    '<div class="actions">' +
    sel('city', L('city'), options('city'), city) +
    sel('lead', L('lead'), options('lead'), lead) +
    btn('export', L('export') + ' JSON') +
    '</div>' +
    chip(L('skipped') + ' ' + issues.length, issues.length ? 'bad' : 'good') +
    (issues.length
      ? '<details><summary>' +
        L('result') +
        '</summary><div class="scroll">' +
        issues.map((w) => '#' + w.line + ' · ' + L(w.code)).join('<br>') +
        '</div></details>'
      : '') +
    (stats
      ? '<div class="metrics">' +
        metric('N', stats.n) +
        metric('MAE °C', fixed(stats.mae)) +
        metric('RMSE °C', fixed(stats.rmse)) +
        metric(L('bias') + ' °C', fixed(stats.bias)) +
        '</div><h2>' +
        L('city') +
        ' / ' +
        L('lead') +
        ' · MAE °C</h2><div class="scroll">' +
        groups
          .map(
            (g) =>
              '<div class="row"><bdi>' +
              E(g.key) +
              ' &nbsp; n=' +
              g.n +
              '</bdi><b>' +
              fixed(g.mae) +
              '</b></div><div class="track"><i style="width:' +
              (100 * g.mae) / max +
              '%"></i></div><small>RMSE ' +
              fixed(g.rmse) +
              ' · ' +
              L('bias') +
              ' ' +
              fixed(g.bias) +
              '</small>',
          )
          .join('') +
        '</div><details><summary>' +
        L('bias') +
        ' · °C</summary><div class="scroll">' +
        selected
          .map(
            (r) =>
              '<div class="row"><code dir="ltr">' +
              r.date +
              ' ' +
              E(r.city) +
              ' +' +
              r.lead +
              '</code>' +
              chip(fixed(r.error), r.error > 0 ? 'bad' : '') +
              '</div>',
          )
          .join('') +
        '</div></details>'
      : '<p>N = 0</p>');
  $('#city').onchange = (e) => {
    city = e.target.value;
    count();
    render();
  };
  $('#lead').onchange = (e) => {
    lead = e.target.value;
    count();
    render();
  };
  bind('export', () => saveJSON({ city, lead, unit: 'C', stats, groups, selected, issues }));
}
