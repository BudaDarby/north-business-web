/* Flujo de caja. Funciones puras, sin DOM. Las usan la página y test.js
   La ganancia cuenta una venta cuando se hace; la caja, cuando el dinero llega. */
(function (root) {
  function num(v) { if (v === '' || v === null || v === undefined) return NaN; v = Number(v); return isFinite(v) ? v : NaN; }
  function opt(v, d) { return v === '' || v === null || v === undefined ? d : num(v); }

  // inp: { cash, sales, goods, fixed, later (% pagado después), delay (meses), supplier (0|1), owed, growth (% al mes) }
  function compute(inp, months) {
    var cash = num(inp.cash), sales = num(inp.sales), goods = num(inp.goods), fixed = opt(inp.fixed, 0),
        later = opt(inp.later, 100), delay = opt(inp.delay, 0), supplier = opt(inp.supplier, 0),
        owed = opt(inp.owed, 0), growth = opt(inp.growth, 0);
    if (!(cash >= 0)) return { error: 'bad_cash' };
    if (!(sales > 0)) return { error: 'no_sales' };
    if (!(goods >= 0) || !(fixed >= 0)) return { error: 'bad_costs' };
    if (!(later >= 0 && later <= 100) || !(owed >= 0) || !(growth >= -100)) return { error: 'bad_terms' };
    months = months || 6;

    var share = later / 100, rows = [], balance = cash, lowest = Infinity, lowestMonth = 0, firstNegative = 0;
    function factor(m) { return Math.pow(1 + growth / 100, m - 1); }
    for (var m = 1; m <= months; m++) {
      var s = sales * factor(m);
      var moneyIn = delay > 0 ? s * (1 - share) + (m > delay ? sales * factor(m - delay) * share : 0) : s;
      if (m === 1) moneyIn += owed;
      var goodsPaid = supplier > 0 ? (m > supplier ? goods * factor(m - supplier) : 0) : goods * factor(m);
      var moneyOut = goodsPaid + fixed;
      balance += moneyIn - moneyOut;
      if (balance < lowest - 0.005) { lowest = balance; lowestMonth = m; }
      if (!firstNegative && balance < -0.005) firstNegative = m;
      rows.push({ month: m, profit: s - goods * factor(m) - fixed, moneyIn: moneyIn, moneyOut: moneyOut, balance: balance });
    }
    return { profit: sales - goods - fixed, rows: rows, lowest: lowest, lowestMonth: lowestMonth, firstNegative: firstNegative, needed: Math.max(0, -lowest) };
  }
  var api = { compute: compute };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CF = api;
})(typeof window !== 'undefined' ? window : this);
