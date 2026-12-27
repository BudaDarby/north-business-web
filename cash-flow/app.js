(function () {
  var $ = function (id) { return document.getElementById(id); };
  var LX = window.CF_T, out = $('out');
  var edited = false;   // el evento "resultado" solo cuenta cuando la persona cambió algún número

  function fmt(s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1]; }); }
  function cur() { return $('cur').value.replace(/[<>&"']/g, ''); }
  function money(x) {
    var v = Math.round(x);
    return (v < 0 ? '-' : '') + cur() + Math.abs(v).toLocaleString(LX.locale);
  }

  function render() {
    var r = CF.compute({ cash: $('cash').value, sales: $('sales').value, goods: $('goods').value, fixed: $('fixed').value,
      later: $('later').value, delay: $('delay').value, supplier: $('supplier').value, owed: $('owed').value, growth: $('growth').value });
    var msg = { bad_cash: LX.errCash, no_sales: LX.errSales, bad_costs: LX.errCosts, bad_terms: LX.errTerms }[r.error];
    if (msg) { out.innerHTML = '<p class="err">' + msg + '</p>'; return; }
    if (edited && window.NB) window.NB.track('resultado'); // solo avisa que se usó; nunca envía los números

    var h = '<p class="headline' + (r.firstNegative ? ' bad' : '') + '">' + (r.firstNegative ? fmt(LX.headOut, r.firstNegative, money(r.needed)) : fmt(LX.headOk, money(r.lowest), r.lowestMonth)) + '</p>';
    h += '<div class="kpis">';
    h += '<div class="kpi"><b>' + money(r.profit) + '</b><span>' + LX.kProfit + '</span></div>';
    h += '<div class="kpi"><b>' + money(r.lowest) + '</b><span>' + LX.kLowest + '</span></div>';
    h += '<div class="kpi"><b>' + money(r.needed) + '</b><span>' + LX.kNeeded + '</span></div>';
    h += '<div class="kpi"><b>' + (r.firstNegative || LX.never) + '</b><span>' + LX.kFirst + '</span></div>';
    h += '</div>';
    if (r.profit < 0) h += '<div class="note bad">' + LX.losing + '</div>';
    h += '<div class="note">' + LX.why + '</div>';
    h += '<table class="qt"><caption>' + LX.tableTitle + '</caption><thead><tr><th>' + LX.tMonth + '</th><th>' + LX.tIn + '</th><th>' + LX.tOut + '</th><th>' + LX.tCash + '</th></tr></thead><tbody>';
    r.rows.forEach(function (x) {
      h += (x.balance < -0.5 ? '<tr class="no">' : '<tr>') + '<td>' + x.month + '</td><td>' + money(x.moneyIn) + '</td><td>' + money(x.moneyOut) + '</td><td>' + money(x.balance) + '</td></tr>';
    });
    out.innerHTML = h + '</tbody></table>';
  }

  $('f').addEventListener('input', function () { edited = true; render(); });
  render();
})();
