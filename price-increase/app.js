(function () {
  var $ = function (id) { return document.getElementById(id); };
  var LX = window.PI_T, out = $('out');
  var edited = false;   // el evento "resultado" solo cuenta cuando la persona cambió algún número

  function fmt(s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1]; }); }
  function cur() { return $('cur').value || ''; }
  function money(x) {
    var neg = x < 0, a = Math.abs(x);
    return (neg ? '-' : '') + cur() + a.toLocaleString(LX.locale, { minimumFractionDigits: a < 1000 ? 2 : 0, maximumFractionDigits: a < 1000 ? 2 : 0 });
  }
  function pc(x) { return (Math.round(x * 10) / 10).toLocaleString(LX.locale, { maximumFractionDigits: 1 }) + '%'; }
  function whole(x) { return Math.round(x).toLocaleString(LX.locale); }

  function tableHtml(price, cost) {
    var h = '<table class="qt"><caption>' + LX.tableTitle + '</caption><thead><tr><th>' + LX.tRaise + '</th><th>' + LX.tPrice + '</th><th>' + LX.tLose + '</th></tr></thead><tbody>';
    PI.table(price, cost).forEach(function (x) {
      h += '<tr><td>' + pc(x.raise) + '</td><td>' + money(x.newPrice) + '</td><td>' + pc(x.maxLossPct) + '</td></tr>';
    });
    return h + '</tbody></table>';
  }

  function render() {
    var r = PI.compute({ price: $('price').value, cost: $('cost').value, newPrice: $('newprice').value, units: $('units').value, lost: $('lost').value });
    var msg = { no_price: LX.errPrice, bad_cost: LX.errCost, no_profit: LX.errNoProfit, bad_new_price: LX.errNewPrice }[r.error];
    if (msg) { out.innerHTML = '<p class="err">' + msg + '</p>'; return; }
    if (edited && window.NB) window.NB.track('resultado'); // solo avisa que se usó; nunca envía los números

    var h = '<p class="headline">' + fmt(LX.head, pc(r.raisePct), pc(r.maxLossPct)) + '</p>';
    h += '<div class="kpis">';
    h += '<div class="kpi"><b>' + money(r.profit) + '</b><span>' + LX.kProfit + '</span></div>';
    h += '<div class="kpi"><b>' + money(r.newProfit) + '</b><span>' + LX.kNewProfit + '</span></div>';
    h += '<div class="kpi"><b>' + pc(r.profitUpPct) + '</b><span>' + LX.kUp + '</span></div>';
    h += '<div class="kpi"><b>' + pc(r.maxLossPct) + '</b><span>' + LX.kMax + '</span></div>';
    h += '</div>';
    if (r.units) h += '<div class="note">' + fmt(LX.month, whole(r.units), money(r.profitNow), whole(r.keepUnits), whole(r.canLose)) + '</div>';
    if (r.profitAfter !== undefined) {
      var t = Math.abs(r.change) < 0.005 ? LX.same : (r.change > 0 ? LX.gain : LX.loss);
      h += '<div class="note ' + (r.change < -0.005 ? 'bad' : 'good') + '">' + fmt(t, pc(r.lost), money(r.profitAfter), money(Math.abs(r.change))) + '</div>';
    }
    h += '<div class="note">' + LX.why + '</div>';
    h += tableHtml(r.price, r.cost);
    out.innerHTML = h;
  }

  $('f').addEventListener('input', function () { edited = true; render(); });
  render();
})();
