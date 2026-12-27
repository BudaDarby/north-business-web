/* Subida de precio. Funciones puras, sin DOM. Las usan la página y test.js
   Con ganancia por venta p y ganancia nueva n, se puede perder hasta (1 - p/n) de las ventas y ganar lo mismo. */
(function (root) {
  function num(v) { if (v === '' || v === null || v === undefined) return NaN; v = Number(v); return isFinite(v) ? v : NaN; }

  // inp: { price, cost, newPrice, units, lost }  (lost = % de clientes que la persona cree que perderá)
  function compute(inp) {
    var price = num(inp.price), cost = num(inp.cost), np = num(inp.newPrice), units = num(inp.units), lost = num(inp.lost);
    if (!(price > 0)) return { error: 'no_price' };
    if (!(cost >= 0)) return { error: 'bad_cost' };
    if (cost >= price) return { error: 'no_profit' };
    if (!(np > price)) return { error: 'bad_new_price' };

    var profit = price - cost, newProfit = np - cost;
    var out = {
      price: price, cost: cost, newPrice: np, profit: profit, newProfit: newProfit,
      raisePct: (np / price - 1) * 100,
      profitUpPct: (newProfit / profit - 1) * 100,
      maxLossPct: (1 - profit / newProfit) * 100
    };
    if (units > 0) {
      out.units = units;
      out.profitNow = profit * units;
      out.keepUnits = units * profit / newProfit;      // ventas que bastan para ganar lo mismo
      out.canLose = units - out.keepUnits;
      if (lost >= 0 && lost <= 100) {
        out.lost = lost;
        out.lostUnits = units * lost / 100;
        out.profitAfter = (units - out.lostUnits) * newProfit;
        out.change = out.profitAfter - out.profitNow;
      }
    }
    return out;
  }

  // Tabla rápida: cuánto se puede perder con subidas comunes
  function table(price, cost, list) {
    return (list || [5, 10, 15, 20, 25, 30]).map(function (p) {
      var r = compute({ price: price, cost: cost, newPrice: price * (1 + p / 100) });
      return r.error ? null : { raise: p, newPrice: r.newPrice, maxLossPct: r.maxLossPct };
    }).filter(Boolean);
  }
  var api = { compute: compute, table: table };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PI = api;
})(typeof window !== 'undefined' ? window : this);
