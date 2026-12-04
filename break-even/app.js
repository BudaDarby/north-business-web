(function () {
  var $ = function (id) { return document.getElementById(id); };
  var prods = $('prods'), out = $('out');
  var LX = window.BE_T;
  function fmt(s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1]; }); }
  var DEFAULT = [{ name: LX.defaultName, price: 4, cost: 1.2, share: 100 }];
  var MAX = 5;
  var edited = false; // el evento "resultado" solo cuenta cuando la persona cambió algún número

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function addRow(p) {
    var d = document.createElement('div');
    d.className = 'prod';
    d.innerHTML =
      '<div class="nm"><label>' + LX.lName + '</label><input type="text" class="pn" maxlength="24" value="' + esc(p.name) + '"></div>' +
      '<div><label>' + LX.lPrice + '</label><input type="number" class="pp" inputmode="decimal" min="0" step="any" value="' + p.price + '"></div>' +
      '<div><label>' + LX.lCost + '</label><input type="number" class="pc" inputmode="decimal" min="0" step="any" value="' + p.cost + '"></div>' +
      '<div class="share"><label>' + LX.lShare + '</label><input type="number" class="ps" inputmode="decimal" min="0" max="100" step="any" value="' + p.share + '"></div>' +
      '<button type="button" class="rm" aria-label="' + LX.rmAria + '" title="' + LX.rmTitle + '">×</button>';
    d.querySelector('.rm').onclick = function () { d.remove(); sync(); };
    prods.appendChild(d);
  }
  function rows() {
    return Array.prototype.map.call(prods.children, function (d) {
      return { name: d.querySelector('.pn').value, price: d.querySelector('.pp').value, cost: d.querySelector('.pc').value, share: d.querySelector('.ps').value };
    });
  }
  function sync() {
    var n = prods.children.length;
    Array.prototype.forEach.call(prods.children, function (d) { d.classList.toggle('single', n === 1); });
    $('add').style.display = n >= MAX ? 'none' : '';
    render();
  }

  var cur = function () { return $('cur').value || ''; };
  function money(x) {
    var neg = x < 0, a = Math.abs(x);
    var s = a.toLocaleString(LX.locale, { maximumFractionDigits: a < 100 ? 2 : 0, minimumFractionDigits: a < 100 ? 2 : 0 });
    return (neg ? '-' : '') + cur() + s;
  }
  function n0(x) { return (Math.round(x) + 0).toLocaleString(LX.locale).replace('-0', '0'); }
  function unit() { return ($('unit').value || LX.unitFallback).trim(); }

  function chart(r) {
    var W = 600, H = 300, L = 54, R = 16, T = 14, B = 40, pw = W - L - R, ph = H - T - B;
    var mx = r.maxUnits;
    var rev = function (u) { return r.avgPrice * u; }, cost = function (u) { return r.fixedTotal + r.avgCost * u; };
    var my = Math.max(rev(mx), cost(mx)) * 1.05;
    var X = function (u) { return L + (u / mx) * pw; }, Y = function (v) { return T + ph - (v / my) * ph; };
    var be = r.beUnits, s = '';
    s += '<polygon points="' + X(0) + ',' + Y(cost(0)) + ' ' + X(be) + ',' + Y(rev(be)) + ' ' + X(0) + ',' + Y(0) + '" style="fill:var(--red)" opacity=".16"/>';
    s += '<polygon points="' + X(be) + ',' + Y(rev(be)) + ' ' + X(mx) + ',' + Y(rev(mx)) + ' ' + X(mx) + ',' + Y(cost(mx)) + '" style="fill:var(--mint)" opacity=".16"/>';
    s += '<line x1="' + L + '" y1="' + Y(0) + '" x2="' + (W - R) + '" y2="' + Y(0) + '" style="stroke:var(--axis)"/>';
    s += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + Y(0) + '" style="stroke:var(--axis)"/>';
    s += '<line x1="' + X(0) + '" y1="' + Y(cost(0)) + '" x2="' + X(mx) + '" y2="' + Y(cost(mx)) + '" style="stroke:var(--red)" stroke-width="3"/>';
    s += '<line x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(mx) + '" y2="' + Y(rev(mx)) + '" style="stroke:var(--copper)" stroke-width="3"/>';
    s += '<line x1="' + X(be) + '" y1="' + Y(rev(be)) + '" x2="' + X(be) + '" y2="' + Y(0) + '" style="stroke:var(--mint)" stroke-dasharray="5 5"/>';
    s += '<circle cx="' + X(be) + '" cy="' + Y(rev(be)) + '" r="7" style="fill:var(--mint)"/>';
    var ta = be / mx > .7 ? 'end' : 'middle';
    s += '<text x="' + X(be) + '" y="' + (H - 18) + '" style="fill:var(--mint)" font-size="15" font-weight="700" text-anchor="' + ta + '">' + n0(r.beUnitsCeil) + ' ' + esc(unit()) + '</text>';
    s += '<text x="' + (L + 6) + '" y="' + (Y(cost(0)) - 8) + '" style="fill:var(--red)" font-size="13">' + fmt(LX.chCosts, money(r.fixedTotal)) + '</text>';
    s += '<text x="' + (W - R) + '" y="' + (Y(rev(mx)) + 18) + '" style="fill:var(--copper)" font-size="13" text-anchor="end">' + LX.chRevenue + '</text>';
    s += '<text x="' + (L + 8) + '" y="' + (Y(0) - 8) + '" style="fill:var(--red)" font-size="12" opacity=".9">' + LX.chLoss + '</text>';
    s += '<text x="' + (W - R - 8) + '" y="' + (Y(0) - 8) + '" style="fill:var(--mint)" font-size="12" text-anchor="end" opacity=".9">' + LX.chProfit + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + fmt(LX.chAria, n0(r.beUnitsCeil), esc(unit())) + '">' + s + '</svg>';
  }

  function render() {
    var r = BE.compute({ products: rows(), fixed: $('fixed').value, ownerPay: $('pay').value, days: $('days').value, target: $('target').value, expected: $('exp').value });
    var u = esc(unit()), h = '';
    if (r.error === 'no_products') { out.innerHTML = '<p class="err">' + LX.needPrice + '</p>'; return; }
    if (r.error === 'no_contribution') {
      out.innerHTML = '<p class="err">' + LX.losesTitle + '</p><p>' + fmt(LX.losesBody, money(r.avgCost), money(r.avgPrice)) + '</p>';
      return;
    }
    if (r.fixedTotal <= 0) { out.innerHTML = '<p class="err">' + LX.needFixedTitle + '</p><p>' + LX.needFixedBody + '</p>'; return; }
    if (edited && window.NB) window.NB.track('resultado'); // solo avisa que se usó; nunca envía los números
    h += '<p style="margin:0;color:var(--muted)">' + LX.beAt + '</p>';
    h += '<div class="big">' + n0(r.beUnitsCeil) + '<small>' + fmt(LX.perMonth, u) + '</small></div>';
    h += '<div class="kpis">';
    h += '<div class="kpi"><b>' + n0(r.beUnitsPerDay) + '</b><span>' + fmt(LX.perDay, u) + '</span></div>';
    h += '<div class="kpi"><b>' + money(r.beRevenue) + '</b><span>' + LX.salesPerMonth + '</span></div>';
    h += '<div class="kpi"><b>' + money(r.contribution) + '</b><span>' + fmt(LX.contribution, Math.round(r.contributionPct * 100)) + '</span></div>';
    h += '<div class="kpi"><b>' + money(r.fixedTotal) + '</b><span>' + (r.ownerPay > 0 ? LX.fixedWithPay : LX.fixedOnly) + '</span></div>';
    h += '</div>';
    if (r.ownerPay > 0) h += '<div class="note bad">' + fmt(LX.withoutPay, n0(r.withoutPay), u, n0(r.beUnitsCeil)) + '</div>';
    else h += '<div class="note">' + LX.noPay + '</div>';
    if (!r.mixOk) h += '<div class="note">' + fmt(LX.shareScaled, Math.round(r.shareSum)) + '</div>';
    if (r.targetUnits) h += '<div class="note good">' + fmt(LX.target, money(+$('target').value), n0(r.targetUnits), u, n0(r.targetPerDay)) + '</div>';
    if (r.expected) {
      if (r.profit >= 0) h += '<div class="note good">' + fmt(LX.earn, n0(r.expected), u, money(r.profit), Math.round(r.marginOfSafety * 100), money(r.profitIfDown20)) + '</div>';
      else h += '<div class="note bad">' + fmt(LX.lose, n0(r.expected), u, money(-r.profit), n0(r.beUnitsCeil - r.expected)) + '</div>';
    }
    h += chart(r);
    out.innerHTML = h;
  }

  DEFAULT.forEach(addRow);
  $('add').onclick = function () { if (prods.children.length < MAX) { addRow({ name: LX.newProduct + ' ' + (prods.children.length + 1), price: '', cost: '', share: 0 }); sync(); } };
  $('f').addEventListener('input', function () { edited = true; render(); });
  sync();
})();
