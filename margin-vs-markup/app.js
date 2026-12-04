(function () {
  var $ = function (id) { return document.getElementById(id); };
  var LX = window.MM_T, out = $('out');
  var field = 'markup';      // cuál de los tres campos enlazados mandó por última vez
  var edited = false;        // el evento "resultado" solo cuenta cuando la persona cambió algún número
  var LINKED = ['price', 'markup', 'margin'];

  function fmt(s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1]; }); }
  function cur() { return $('cur').value || ''; }
  function money(x) {
    var neg = x < 0, a = Math.abs(x);
    return (neg ? '-' : '') + cur() + a.toLocaleString(LX.locale, { minimumFractionDigits: a < 1000 ? 2 : 0, maximumFractionDigits: a < 1000 ? 2 : 0 });
  }
  function pc(x) { return (Math.round(x * 10) / 10).toLocaleString(LX.locale, { maximumFractionDigits: 1 }) + '%'; }
  function plain(x, d) { return String(Number(x.toFixed(d))); }

  function bar(r) {
    var W = 600, H = 70, costW = Math.max(0, Math.min(1, r.cost / r.price)) * W;
    var profitOk = r.profit > 0;
    if (!profitOk) costW = W;
    var s = '<rect x="0" y="10" width="' + costW + '" height="34" rx="6" style="fill:var(--red)"/>';
    if (profitOk) s += '<rect x="' + costW + '" y="10" width="' + (W - costW) + '" height="34" rx="6" style="fill:var(--mint)"/>';
    s += '<text x="10" y="32" style="fill:var(--on)" font-size="14" font-weight="700">' + fmt(LX.barCost, money(r.cost)) + '</text>';
    if (profitOk && W - costW > 90) s += '<text x="' + (W - 10) + '" y="32" style="fill:var(--on)" font-size="14" font-weight="700" text-anchor="end">' + fmt(LX.barProfit, money(r.profit)) + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + fmt(LX.barAria, money(r.price), money(r.cost), money(r.profit)) + '">' + s + '</svg>';
  }

  function writeOthers(r) {
    // Escribe los dos campos que la persona NO está editando; el que manda no se toca.
    if (field !== 'price') $('price').value = plain(r.price, 2);
    if (field !== 'markup') $('markup').value = plain(r.markup, 1);
    if (field !== 'margin') $('margin').value = plain(r.margin, 1);
  }

  function render() {
    var raw = $(field).value;
    if (raw === '' || raw === null) { out.innerHTML = '<p class="err">' + LX.errValue + '</p>'; return; }
    var r = MM.compute({ cost: $('cost').value, field: field, value: raw, units: $('units').value });
    if (r.error === 'no_cost') { out.innerHTML = '<p class="err">' + LX.errCost + '</p>'; return; }
    if (r.error === 'margin_too_high') { out.innerHTML = '<p class="err">' + LX.errMargin + '</p>'; return; }
    if (r.error) { out.innerHTML = '<p class="err">' + LX.errValue + '</p>'; return; }
    writeOthers(r);
    if (edited && window.NB) window.NB.track('resultado'); // solo avisa que se usó; nunca envía los números

    var h = '', head = field === 'markup' ? fmt(LX.headMarkup, pc(r.markup), pc(r.margin))
      : field === 'margin' ? fmt(LX.headMargin, pc(r.margin), pc(r.markup))
      : fmt(LX.headPrice, money(r.price), pc(r.markup), pc(r.margin));
    h += '<p class="headline">' + head + '</p>';
    h += '<div class="kpis">';
    h += '<div class="kpi"><b>' + money(r.price) + '</b><span>' + LX.kPrice + '</span></div>';
    h += '<div class="kpi"><b>' + money(r.profit) + '</b><span>' + LX.kProfit + '</span></div>';
    h += '<div class="kpi"><b>' + pc(r.markup) + '</b><span>' + LX.kMarkup + '</span></div>';
    h += '<div class="kpi"><b>' + pc(r.margin) + '</b><span>' + LX.kMargin + '</span></div>';
    h += '</div>';
    h += bar(r);
    if (r.profit < 0) h += '<div class="note bad">' + fmt(LX.loss, money(-r.profit)) + '</div>';
    if (field === 'markup' && r.mistake) {
      var m = r.mistake, t = fmt(LX.mistake, pc(m.n), pc(m.realMargin), money(m.priceForMargin), pc(m.markupForMargin));
      if (m.gapPerMonth) t += fmt(LX.mistakeMonth, Math.round(+$('units').value).toLocaleString(LX.locale), money(m.gapPerMonth));
      h += '<div class="note bad">' + t + '</div>';
    }
    h += '<div class="note">' + LX.explain + '</div>';
    out.innerHTML = h;
  }

  $('f').addEventListener('input', function (e) {
    edited = true;
    if (LINKED.indexOf(e.target.id) !== -1) field = e.target.id;
    render();
  });
  render();
})();
