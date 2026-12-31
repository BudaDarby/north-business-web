/* Margin vs markup. Pure functions, no DOM. Used by the page and by test.js
   markup = profit / cost (on cost)   margin = profit / price (on price) */
(function (root) {
  function num(v) { v = Number(v); return isFinite(v) ? v : NaN; }

  // inp: { cost, field: 'price'|'markup'|'margin', value, units }
  function compute(inp) {
    var cost = num(inp.cost), v = num(inp.value), units = num(inp.units);
    if (!(cost > 0)) return { error: 'no_cost' };
    if (!(v >= 0)) return { error: 'bad_value' };
    var price;
    if (inp.field === 'price') price = v;
    else if (inp.field === 'markup') price = cost * (1 + v / 100);
    else if (inp.field === 'margin') { if (v >= 100) return { error: 'margin_too_high' }; price = cost / (1 - v / 100); }
    else return { error: 'bad_field' };
    if (!(price > 0)) return { error: 'bad_value' };

    var profit = price - cost;
    var out = { cost: cost, price: price, profit: profit, markup: profit / cost * 100, margin: profit / price * 100 };

    // El error clásico: sumar N% de recargo creyendo que es un margen de N%.
    var n = out.markup;
    if (n > 0 && n < 100) {
      // precio si N% fuera de verdad el margen, subido al centavo como se cobra (10 y 30% -> 14.29)
      var wanted = Math.ceil(cost / (1 - n / 100) * 100 - 1e-6) / 100;
      out.mistake = {
        n: n,
        realMargin: n / (100 + n) * 100,
        priceForMargin: wanted,
        markupForMargin: n / (100 - n) * 100,
        gapPerSale: wanted - price
      };
      if (units > 0) out.mistake.gapPerMonth = out.mistake.gapPerSale * units;
    }
    return out;
  }
  var api = { compute: compute };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MM = api;
})(typeof window !== 'undefined' ? window : this);
