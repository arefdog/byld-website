// BYLD Refurb — deal cash-flow widget. Illustrative model, no dependencies.
(function () {
  var root = document.getElementById('cf');
  if (!root) return;

  var S = { rule: 'B', vat: 0.21, mult: 1.25, ppm: 7000, m2: 90, wpm: 850, works: 4, market: 4,
    split: 50, growth: 0, str: 'off', rent: 4, debt: 60, rate: 8, passfin: 'off', vshare: 'on', hO: 40000, hB: 30000 };
  var VATS = 0.21;
  var AG = 0.035 * 1.21, NOTARY = 1500, HOLD = 250, FEE = 0.10, CONT = 0.10, STR_SETUP = 8000;

  function eur(v) { return (v < 0 ? '−' : '') + '€' + Math.round(Math.abs(v)).toLocaleString('en-GB'); }
  function k(v) { var a = Math.abs(v); return (v < 0 ? '−' : '') + '€' + (a >= 1e6 ? (a / 1e6).toFixed(1) + 'M' : Math.round(a / 1000) + 'k'); }
  function dur(m) { var y = Math.floor(m / 12), r = m % 12; return (y ? y + ' yr' + (y > 1 ? 's' : '') : '') + (y && r ? ' ' : '') + (r ? r + ' mo' : ''); }
  function $(s) { return root.querySelector(s); }

  function model() {
    S.asis = S.ppm * S.m2;
    var base = S.wpm * S.m2, pem = 0.85 * base;
    var works = base * (1 + CONT) * (1 + S.vat);
    var arch = 0.06 * pem * 1.21, icio = 0.0375 * pem;
    var sB = S.split / 100, rentOn = S.str === 'on', vs = S.vshare === 'on' ? VATS : 0, vat = 0;
    var rows = [];
    function row(phase, what, out) { rows.push({ phase: phase, what: what, out: out, bIn: 0, oIn: 0 }); }

    row('sign', 'Sign, valuation, insurance, architect 50%', 1000 + arch / 2);
    for (var i = 0; i < S.works; i++) {
      var what = 'Works ' + (i + 1) + '/' + S.works, extra = 0;
      if (i === 0) { extra = 271 + icio; what = 'Declaración responsable, ICIO, ' + what; }
      if (i === S.works - 1) { extra += arch / 2; what += ', architect 50%'; }
      row('works', what, 0.95 / S.works * works + extra);
    }
    for (var j = 0; j < S.market; j++) {
      var w = rentOn ? 'Listed, rented' : 'On the market', o = 0;
      if (j === 0) { o = works * 0.05 + (rentOn ? STR_SETUP : 0); w = 'Retention 5%, ' + (rentOn ? 'furnish for rental, ' : '') + 'listed'; }
      if (j === S.market - 1) w += (j === 0 ? ', ' : ' · ') + 'arras signed';
      row('market', w, o);
    }
    row('notary', 'Notary and registry preparation', 0);
    row('deed', 'Deed: sale proceeds paid out', 0);
    var n = rows.length;

    // Holding costs and rental income, month by month
    var ownerOut = 0, rentB = 0, rentO = 0, holdB = 0;
    var mi = 0;
    rows.forEach(function (r) {
      var rent = 0;
      if (rentOn && r.phase === 'market') { rent = S.asis * S.mult * Math.pow(1 + S.growth / 100, mi / 12) * S.rent / 100 / 12; mi++; }
      var cover = Math.min(rent, HOLD), surplus = rent - cover;
      if (S.rule === 'A') { r.out += HOLD - cover; holdB += HOLD - cover; }
      else { r.oOut = HOLD - cover; ownerOut += HOLD - cover; }
      var rv = surplus * sB * vs; vat += rv;
      r.bIn += surplus * sB; r.oIn += surplus * (1 - sB) - rv;
      rentB += surplus * sB; rentO += surplus * (1 - sB) - rv;
    });

    var cap = rows.reduce(function (a, r) { return a + r.out; }, 0);

    // Financing: a share of each month's BYLD costs is borrowed; interest
    // compounds monthly and the loan is repaid at the deed.
    var d = S.debt / 100, mr = S.rate / 100 / 12, bal = 0, interest = 0;
    rows.forEach(function (r, i) {
      r.loan = r.out * d; bal += r.loan;
      if (i < n - 1) { var it = bal * mr; bal += it; interest += it; }
    });
    var wcost = cap + (S.passfin === 'on' ? interest : 0);
    var years = S.market / 12;
    var sale = S.asis * S.mult * Math.pow(1 + S.growth / 100, years);
    var net = sale * (1 - AG) - NOTARY;
    var fee = S.rule === 'B' ? FEE * cap : 0;
    var prot = S.rule === 'A' ? S.asis : S.asis * (1 - AG);
    var rem = net, b = Math.min(rem, wcost + fee); rem -= b;
    var ow = Math.min(rem, prot); rem -= ow; b += rem * sB; ow += rem * (1 - sB);
    // VAT on BYLD's fee and gain share: invoiced to the owner, paid from the owner's part
    var sv = (fee + rem * sB) * vs; ow -= sv; vat += sv;
    rows[n - 1].bIn += b; rows[n - 1].oIn += ow; rows[n - 1].loan -= bal;

    var bTotIn = rows.reduce(function (a, r) { return a + r.bIn; }, 0);
    var profit = bTotIn - cap - interest;
    var c = 0, peak = 0;
    rows.forEach(function (r) { c += r.bIn - r.out + r.loan; r.cum = c; peak = Math.min(peak, c); });
    var equity = -peak;
    var ownerTotal = rows.reduce(function (a, r) { return a + r.oIn - (r.oOut || 0); }, 0);

    // BYLD IRR on monthly flows
    var flows = rows.map(function (r) { return r.bIn - r.out + r.loan; });
    function npv(rt) { return flows.reduce(function (a, f, t) { return f ? a + f / Math.pow(1 + rt, t) : a; }, 0); }
    var irr = null, lo = -0.2, hi = 1;
    if (npv(lo) * npv(hi) < 0) { for (var it = 0; it < 80; it++) { var mid = (lo + hi) / 2; if (npv(mid) > 0) lo = mid; else hi = mid; } irr = Math.pow(1 + lo, 12) - 1; }

    return { rows: rows, n: n, cap: cap, sale: sale, profit: profit, roc: equity ? profit / equity : 0, irr: irr,
      interest: interest, equity: equity, repay: bal, vat: vat,
      ownerTotal: ownerTotal, rentB: rentB, rentO: rentO,
      cashOffer: S.asis * 0.85, listAsIs: S.asis * (1 - AG) - NOTARY };
  }

  var PH_COL = { sign: '#e8e6e1', works: '#d9d0bd', market: '#e4e9e2', notary: '#ecebe7', deed: '#0a0a0a' };

  function chart(m, cums, labels) {
    var box = $('#cf-chart'), W = Math.max(320, Math.round(box.clientWidth || 720));
    var H = Math.max(260, Math.min(560, Math.round(window.innerHeight - 250)));
    var pl = 58, pr = 12, ph = 26, pt = ph + 14, pb = 28;
    var outs = m.rows.map(function (r) { return -r.out; });
    var lo = Math.min.apply(null, cums.concat(outs)), hi = Math.max(0, Math.max.apply(null, cums));
    var raw = (hi - lo) / 6 || 1, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
    var step = (f > 5 ? 10 : f > 2 ? 5 : f > 1 ? 2 : 1) * mag;
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step || step;
    var y = function (v) { return pt + (hi - v) / (hi - lo) * (H - pt - pb); };
    var bw = (W - pl - pr) / m.n, x = function (i) { return pl + bw * i + bw / 2; };
    var s = '';
    // Phase band, aligned with the months below it
    var segs = [];
    m.rows.forEach(function (r, i) { var l = segs[segs.length - 1]; if (l && l.p === r.phase) l.c++; else segs.push({ p: r.phase, c: 1, i: i }); });
    segs.forEach(function (g) {
      var x0 = pl + bw * g.i, w = bw * g.c, dark = g.p === 'deed', lab = labels[g.p];
      s += '<rect x="' + (x0 + 1) + '" y="0" width="' + Math.max(1, w - 2) + '" height="' + ph + '" rx="2" fill="' + PH_COL[g.p] + '"><title>' + lab + ' · ' + dur(g.c) + '</title></rect>';
      if (w > lab.length * 6.5 + 8) s += '<text x="' + (x0 + w / 2) + '" y="' + (ph / 2 + 4) + '" text-anchor="middle" class="cf-phl"' + (dark ? ' fill="#fff"' : '') + '>' + lab + '</text>';
      s += '<line x1="' + x0 + '" x2="' + x0 + '" y1="' + ph + '" y2="' + (H - pb) + '" stroke="#efede8"/>';
    });
    for (var g = lo; g <= hi + 1e-6; g += step) {
      s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(g) + '" y2="' + y(g) + '" stroke="' + (Math.abs(g) < 1e-6 ? '#9a978f' : '#e3e1dc') + '"/>';
      s += '<text x="' + (pl - 8) + '" y="' + (y(g) + 4) + '" text-anchor="end" class="cf-ax">' + k(g) + '</text>';
    }
    var bwid = Math.max(1, Math.min(28, bw * 0.6));
    m.rows.forEach(function (r, i) {
      if (r.out) s += '<rect x="' + (x(i) - bwid / 2) + '" y="' + y(0) + '" width="' + bwid + '" height="' + (y(-r.out) - y(0)) + '" fill="#9a3a2b" rx="' + (bwid > 4 ? 2 : 0) + '"><title>Month ' + (i + 1) + ': ' + eur(-r.out) + '</title></rect>';
    });
    s += '<polyline fill="none" stroke="#0a0a0a" stroke-width="2" stroke-linejoin="round" points="' + cums.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ') + '"/>';
    if (m.n <= 36) cums.forEach(function (v, i) { s += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.5" fill="#0a0a0a"><title>Month ' + (i + 1) + ': ' + eur(v) + '</title></circle>'; });
    var every = m.n <= 24 ? 1 : m.n <= 72 ? 6 : m.n <= 144 ? 12 : 24;
    for (var t = 0; t < m.n; t += every) {
      var lab = m.n <= 24 ? 'M' + (t + 1) : (t % 12 === 0 ? 'Y' + (t / 12 + 1) : 'M' + (t + 1));
      s += '<text x="' + x(t) + '" y="' + (H - 8) + '" text-anchor="middle" class="cf-ax">' + lab + '</text>';
    }
    box.innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Deal phases, BYLD monthly cash out and equity position">' + s + '</svg>';
  }

  function cell(v, cls) { return v ? '<td class="' + cls + '">' + eur(v) + '</td>' : '<td>—</td>'; }

  function render() {
    root.querySelectorAll('[data-k]').forEach(function (b) { b.classList.toggle('on', String(S[b.dataset.k]) === b.dataset.v); });
    $('#cf-mult-out').textContent = '×' + S.mult.toFixed(2);
    $('#cf-works-out').textContent = S.works + ' months';
    $('#cf-market-out').textContent = dur(S.market);
    $('#cf-ppm-out').textContent = '€' + S.ppm.toLocaleString('en-GB') + '/m² · ' + eur(S.ppm * S.m2);
    $('#cf-m2-out').textContent = S.m2.toLocaleString('en-GB') + ' m²';
    $('#cf-wpm-out').textContent = '€' + S.wpm.toLocaleString('en-GB') + '/m²';
    $('#cf-split-out').textContent = 'BYLD ' + S.split + '% · owner ' + (100 - S.split) + '%';
    $('#cf-growth-out').textContent = S.growth.toFixed(1) + '% / yr';
    $('#cf-rent-out').textContent = S.rent.toFixed(2) + '% · ' + eur(S.ppm * S.m2 * S.mult * S.rent / 100 / 12) + ' / mo';
    $('#cf-rent').disabled = S.str !== 'on';
    $('#cf-rent-ctl').classList.toggle('cf-off', S.str !== 'on');

    $('#cf-hO-out').textContent = eur(S.hO);
    $('#cf-hB-out').textContent = eur(S.hB);
    // Smallest size where each party clears its hurdle (same inputs, size varied)
    var keep = S.m2, minO = null, minB = null;
    for (var z = 50; z <= 2000 && (minO === null || minB === null); z += 5) {
      S.m2 = z; var t = model();
      if (minO === null && t.ownerTotal - t.listAsIs >= S.hO) minO = z;
      if (minB === null && t.profit >= S.hB) minB = z;
    }
    S.m2 = keep;
    var mz = function (v) { return v === null ? '> 2,000 m²' : v.toLocaleString('en-GB') + ' m²'; };
    $('#cf-k10').textContent = minO === null || minB === null ? 'Not viable ≤ 2,000 m²' : mz(Math.max(minO, minB));
    $('#cf-k11').textContent = mz(minO) + ' · ' + mz(minB);

    var m = model();
    var cums = m.rows.map(function (r) { return r.cum; });

    var labels = { sign: 'Sign', works: 'Works', market: S.str === 'on' ? 'Market + rental' : 'Market', notary: 'Notary', deed: 'Payout' };
    chart(m, cums, labels);

    $('#cf-sale-out').textContent = eur(m.sale);
    $('#cf-k1').textContent = eur(m.cap) + ' · ' + eur(m.equity);
    $('#cf-k8').textContent = eur(m.interest);
    $('#cf-debt-out').textContent = S.debt + '%';
    $('#cf-rate-out').textContent = S.rate.toFixed(2) + '% / yr';
    $('#cf-k2').textContent = eur(m.profit);
    $('#cf-k3').textContent = (m.roc * 100).toFixed(1) + '% · ' + (m.irr === null ? '—' : (m.irr * 100).toFixed(1) + '%');
    $('#cf-k4').textContent = eur(m.ownerTotal);
    var dc = m.ownerTotal - m.cashOffer, dl = m.ownerTotal - m.listAsIs;
    $('#cf-k5').textContent = (dc >= 0 ? '+' : '') + eur(dc); $('#cf-k5').className = dc < 0 ? 'cf-neg' : '';
    $('#cf-k6').textContent = (dl >= 0 ? '+' : '') + eur(dl); $('#cf-k6').className = dl < 0 ? 'cf-neg' : '';
    $('#cf-k7').textContent = S.str === 'on' ? eur(m.rentB) + ' / ' + eur(m.rentO) : 'Off';
    $('#cf-total').textContent = dur(m.n);
    $('#cf-k9').textContent = S.vshare === 'on' ? eur(m.vat) : 'Ignored';
    // Owner before vs after
    var pct = function (a, b) { return ((b / a - 1) * 100).toFixed(1) + '%'; };
    var sgn = function (v) { return (v >= 0 ? '+' : '') + eur(v); };
    $('#cf-pv0').textContent = eur(S.asis);
    $('#cf-pv1').textContent = eur(m.sale);
    $('#cf-pvd').textContent = sgn(m.sale - S.asis) + ' (' + (m.sale >= S.asis ? '+' : '') + pct(S.asis, m.sale) + ')';
    $('#cf-om0').textContent = eur(m.listAsIs);
    $('#cf-om1').textContent = eur(m.ownerTotal);
    $('#cf-omd').textContent = sgn(m.ownerTotal - m.listAsIs) + ' (' + (m.ownerTotal >= m.listAsIs ? '+' : '') + pct(m.listAsIs, m.ownerTotal) + ')';
    $('#cf-omd').className = 'cf-ba-d' + (m.ownerTotal < m.listAsIs ? ' cf-neg' : ' cf-pos');
    var bars = [['Cash offer today', m.cashOffer, 0], ['Sell as-is (net)', m.listAsIs, 0], ['As-is valuation', S.asis, 0], ['With BYLD', m.ownerTotal, 1]];
    var vals = bars.map(function (b) { return b[1]; });
    var mx = Math.max.apply(null, vals), base = Math.max(0, Math.floor(Math.min.apply(null, vals) * 0.9 / 50000) * 50000);
    $('#cf-bars').innerHTML = bars.map(function (b) {
      return '<div class="cf-bar' + (b[2] ? ' cf-hi' : '') + '"><span>' + b[0] + '</span><i style="width:' + Math.max(1, (b[1] - base) / (mx - base) * 100).toFixed(1) + '%"></i><b>' + eur(b[1]) + '</b></div>';
    }).join('') + '<p class="cf-note" style="margin-top:4px">Bars start at ' + eur(base) + ' so the differences are visible.</p>';

    // Table: monthly up to 24 months, yearly beyond
    var yearly = m.n > 24, groups = [];
    m.rows.forEach(function (r, i) {
      var key = yearly ? Math.floor(i / 12) : i, g = groups[groups.length - 1];
      if (!g || g.key !== key) { g = { key: key, out: 0, bIn: 0, o: 0, loan: 0, what: [], end: i }; groups.push(g); }
      g.out += r.out; g.loan += r.loan; g.bIn += r.bIn; g.o += r.oIn - (r.oOut || 0); g.end = i;
      var wl = yearly ? labels[r.phase] : r.what; if (g.what.indexOf(wl) < 0) g.what.push(wl);
    });
    $('#cf-period').textContent = yearly ? 'Year' : 'Month';
    var html = groups.map(function (g) {
      return '<tr><td>' + (g.key + 1) + '</td><td>' + g.what.join(yearly ? ', ' : '') + '</td>' + cell(-g.out, 'cf-neg') + (Math.round(g.loan) ? '<td>' + (g.loan > 0 ? '+' : '') + eur(g.loan) + '</td>' : '<td>—</td>') + cell(g.bIn, 'cf-pos') +
        '<td>' + eur(cums[g.end]) + '</td>' + (g.o ? '<td class="' + (g.o < 0 ? 'cf-neg' : 'cf-pos') + '">' + eur(g.o) + '</td>' : '<td>—</td>') + '</tr>';
    }).join('');
    var bIn = m.rows.reduce(function (a, r) { return a + r.bIn; }, 0);
    html += '<tr class="cf-tot"><td></td><td>Total</td><td class="cf-neg">' + eur(-m.cap) + '</td><td>' + (m.interest ? eur(-m.interest) + ' int.' : '—') + '</td><td class="cf-pos">' + eur(bIn) +
      '</td><td>' + eur(m.profit) + '</td><td>' + eur(m.ownerTotal) + '</td></tr>';
    $('#cf-rows').innerHTML = html;
  }

  root.querySelectorAll('[data-k]').forEach(function (b) {
    b.addEventListener('click', function () { var v = b.dataset.v; S[b.dataset.k] = isNaN(+v) ? v : +v; render(); });
  });
  ['mult', 'works', 'market', 'ppm', 'm2', 'debt', 'rate', 'wpm', 'split', 'growth', 'rent', 'hO', 'hB'].forEach(function (p) {
    var el = document.getElementById('cf-' + p);
    el.addEventListener('input', function () { S[p] = +el.value; render(); });
  });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(render, 120); });
  render();
})();
