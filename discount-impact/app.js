(function () {
  var $ = function (id) { return document.getElementById(id); };
  var LX = window.DI_T, out = $('out');
  var edited = false;   // el evento "resultado" solo cuenta cuando la persona cambió algún número

  function fmt(s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1]; }); }
  function cur() { return $('cur').value || ''; }
  function money(x) {
    var neg = x < 0, a = Math.abs(x);
    return (neg ? '-' : '') + cur() + a.toLocaleString(LX.locale, { minimumFractionDigits: a < 1000 ? 2 : 0, maximumFractionDigits: a < 1000 ? 2 : 0 });
  }
  function pc(x) { return (Math.round(x * 10) / 10).toLocaleString(LX.locale, { maximumFractionDigits: 1 }) + '%'; }
  function whole(x) { return Math.round(x).toLocaleString(LX.locale); }

  // Dos barras del mismo ancho (el precio de hoy): antes = costo + ganancia; después = costo + ganancia + descuento.
  function bars(r) {
    var W = 600, H = 120, x0 = 0;
    var costW = r.cost / r.price * W, profW = Math.max(0, r.newProfit) / r.price * W, discW = W - costW - (r.profit > 0 ? profW : 0);
    var beforeProf = W - costW;
    var s = '';
    s += '<text x="0" y="13" style="fill:var(--muted)" font-size="16">' + LX.barBefore + '</text>';
    s += '<rect x="0" y="18" width="' + costW + '" height="30" rx="6" style="fill:var(--red)"/>';
    s += '<rect x="' + costW + '" y="18" width="' + beforeProf + '" height="30" rx="6" style="fill:var(--mint)"/>';
    if (beforeProf > 90) s += '<text x="' + (W - 10) + '" y="38" style="fill:var(--on)" font-size="18" font-weight="700" text-anchor="end">' + LX.barProfit + ' ' + money(r.profit) + '</text>';
    s += '<text x="10" y="38" style="fill:var(--on)" font-size="18" font-weight="700">' + LX.barCost + ' ' + money(r.cost) + '</text>';
    s += '<text x="0" y="74" style="fill:var(--muted)" font-size="16">' + LX.barAfter + '</text>';
    s += '<rect x="0" y="80" width="' + costW + '" height="30" rx="6" style="fill:var(--red)"/>';
    var afterProfW = r.newProfit > 0 ? profW : 0;
    if (afterProfW > 0) s += '<rect x="' + costW + '" y="80" width="' + afterProfW + '" height="30" rx="6" style="fill:var(--mint)"/>';
    if (discW > 0) s += '<rect x="' + (costW + afterProfW) + '" y="80" width="' + discW + '" height="30" rx="6" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/>';
    if (afterProfW > 70) s += '<text x="' + (costW + 10) + '" y="100" style="fill:var(--on)" font-size="18" font-weight="700">' + money(r.newProfit) + '</text>';
    if (discW > 80) s += '<text x="' + (W - 10) + '" y="100" style="fill:var(--muted)" font-size="18" font-weight="700" text-anchor="end">' + LX.barDiscount + ' ' + money(r.priceCut) + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + fmt(LX.barAria, money(r.price), money(r.cost), money(r.profit), money(r.newPrice), money(r.newProfit)) + '">' + s + '</svg>';
  }

  function tableHtml(price, cost) {
    var rows = DI.table(price, cost);
    var h = '<table class="qt"><caption>' + LX.tableTitle + '</caption><thead><tr><th>' + LX.tDiscount + '</th><th>' + LX.tExtra + '</th><th>' + LX.tProfit + '</th></tr></thead><tbody>';
    rows.forEach(function (x) {
      h += '<tr' + (x.feasible ? '' : ' class="no"') + '><td>' + pc(x.discount) + '</td><td>' + (x.feasible ? '+' + pc(x.extraPct) : LX.tNo) + '</td><td>' + money(x.newProfit) + '</td></tr>';
    });
    return h + '</tbody></table>';
  }

  function render() {
    var raw = $('discount').value;
    var r = DI.compute({ price: $('price').value, cost: $('cost').value, discount: raw === '' ? NaN : raw, units: $('units').value });
    var msg = { no_price: LX.errPrice, bad_cost: LX.errCost, no_profit: LX.errNoProfit, bad_discount: LX.errDiscount }[r.error];
    if (msg) { out.innerHTML = '<p class="err">' + msg + '</p>'; return; }
    if (edited && window.NB) window.NB.track('resultado'); // solo avisa que se usó; nunca envía los números

    var head;
    if (r.discount === 0) head = LX.headZero;
    else if (r.feasible) head = fmt(LX.headOk, pc(r.discount), pc(r.extraPct));
    else if (r.newProfit < -1e-9) head = fmt(LX.headLoss, pc(r.discount), money(-r.newProfit));
    else head = fmt(LX.headNo, pc(r.discount));

    var h = '<p class="headline">' + head + '</p>';
    h += '<div class="kpis">';
    h += '<div class="kpi"><b>' + money(r.newPrice) + '</b><span>' + LX.kNewPrice + '</span></div>';
    h += '<div class="kpi"><b>' + money(r.newProfit) + '</b><span>' + LX.kNewProfit + '</span></div>';
    h += '<div class="kpi"><b>' + pc(Math.min(100, r.profitDropPct)) + '</b><span>' + LX.kDrop + '</span></div>';
    h += '<div class="kpi"><b>' + pc(r.margin) + '</b><span>' + LX.kMargin + '</span></div>';
    h += '</div>';
    h += bars(r);
    if (r.units) {
      var t = fmt(LX.month, whole(r.units), money(r.profitNow), money(r.profitSameVolume), money(r.lostSameVolume));
      if (r.feasible && r.discount > 0) t += fmt(LX.monthNeed, money(r.profitNow), whole(r.unitsNeeded), whole(r.extraUnits));
      if (r.discount > 0) h += '<div class="note bad">' + t + '</div>';
    }
    h += '<div class="note">' + fmt(LX.max, pc(r.maxDiscount)) + '</div>';
    h += '<div class="note">' + LX.why + '</div>';
    h += tableHtml(r.price, r.cost);
    out.innerHTML = h;
  }

  $('f').addEventListener('input', function () { edited = true; render(); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-discount]'), function (b) {
    b.addEventListener('click', function () { $('discount').value = b.getAttribute('data-discount'); edited = true; render(); });
  });
  render();
})();
