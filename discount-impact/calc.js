/* Impacto de un descuento. Funciones puras, sin DOM. Las usan la página y test.js
   Con un descuento d (en % del precio) y un margen m (ganancia / precio), para ganar lo mismo
   hay que vender d / (m - d) más. Si d >= m, ninguna cantidad extra lo compensa. */
(function (root) {
  function num(v) { v = Number(v); return isFinite(v) ? v : NaN; }

  // inp: { price, cost, discount, units }
  function compute(inp) {
    var price = num(inp.price), cost = num(inp.cost), d = num(inp.discount), units = num(inp.units);
    if (!(price > 0)) return { error: 'no_price' };
    if (!(cost >= 0)) return { error: 'bad_cost' };
    if (cost >= price) return { error: 'no_profit' };
    if (!(d >= 0) || d >= 100) return { error: 'bad_discount' };

    var profit = price - cost;
    var newPrice = price * (1 - d / 100);
    var newProfit = newPrice - cost;
    var out = {
      price: price, cost: cost, discount: d, profit: profit,
      margin: profit / price * 100,
      newPrice: newPrice, newProfit: newProfit,
      newMargin: newPrice > 0 ? newProfit / newPrice * 100 : 0,
      priceCut: price - newPrice,
      profitDropPct: (profit - newProfit) / profit * 100,
      maxDiscount: profit / price * 100      // un descuento igual al margen deja la ganancia en cero
    };
    if (newProfit > 1e-9) {
      out.feasible = true;
      out.extraPct = (profit / newProfit - 1) * 100;
    } else {
      out.feasible = false;                   // ganancia cero o pérdida por venta: no se compensa vendiendo más
    }
    if (units > 0) {
      out.units = units;
      out.profitNow = profit * units;
      out.profitSameVolume = newProfit * units;                 // si el descuento no trae ni una venta más
      out.lostSameVolume = (profit - newProfit) * units;
      if (out.feasible) { out.unitsNeeded = units * profit / newProfit; out.extraUnits = out.unitsNeeded - units; }
    }
    return out;
  }

  // Tabla rápida: cuánto más hay que vender con descuentos comunes
  function table(price, cost, list) {
    return (list || [5, 10, 15, 20, 25, 30]).map(function (d) {
      var r = compute({ price: price, cost: cost, discount: d });
      return r.error ? null : { discount: d, feasible: r.feasible, extraPct: r.extraPct, newProfit: r.newProfit };
    }).filter(Boolean);
  }
  var api = { compute: compute, table: table };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DI = api;
})(typeof window !== 'undefined' ? window : this);
