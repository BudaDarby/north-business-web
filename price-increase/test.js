const { compute, table } = require('./calc.js');
let bad = 0;
function eq(label, got, want) { const ok = Math.abs(got - want) < 1e-6; if (!ok) bad++; console.log((ok ? 'ok  ' : 'FAIL') + ' ' + label, got, ok ? '' : '(want ' + want + ')'); }
function yes(label, c) { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + label); }
// café: 4.00 -> 4.50, costo 2.50, 1000 vasos, pierde 15%
let r = compute({ price: 4, cost: 2.5, newPrice: 4.5, units: 1000, lost: 15 });
eq('max loss %', r.maxLossPct, 25); eq('keep units', r.keepUnits, 750); eq('profit now', r.profitNow, 1500);
eq('profit after', r.profitAfter, 1700); eq('change', r.change, 200);
// barbería: 20 -> 24, costo 8, 200 cortes: puede perder 50
r = compute({ price: 20, cost: 8, newPrice: 24, units: 200 });
eq('barber max loss', r.maxLossPct, 25); eq('barber can lose', r.canLose, 50);
eq('same total', r.keepUnits * r.newProfit, r.profitNow);
yes('table has 6 rows', table(4, 2.5).length === 6);
yes('no price', compute({ price: '', cost: 1, newPrice: 2 }).error === 'no_price');
yes('empty cost', compute({ price: 4, cost: '', newPrice: 5 }).error === 'bad_cost');
yes('no profit', compute({ price: 4, cost: 4, newPrice: 5 }).error === 'no_profit');
yes('not a raise', compute({ price: 4, cost: 2, newPrice: 4 }).error === 'bad_new_price');
yes('no units, no monthly figures', compute({ price: 4, cost: 2, newPrice: 5 }).profitNow === undefined);
yes('empty lost, no scenario', compute({ price: 4, cost: 2, newPrice: 5, units: 10, lost: '' }).profitAfter === undefined);
console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); process.exit(bad ? 1 : 0);
