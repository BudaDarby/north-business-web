const { compute, table } = require('./calc.js');
let bad = 0;
function eq(label, got, want) { const ok = Math.abs(got - want) < 1e-6; if (!ok) bad++; console.log((ok ? 'ok  ' : 'FAIL') + ' ' + label, got, ok ? '' : '(want ' + want + ')'); }
function yes(label, c) { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + label); }
// precio 100, costo 60 (margen 40%), descuento 10%: ganancia 40 -> 30, hay que vender 33.3% más
let r = compute({ price: 100, cost: 60, discount: 10, units: 300 });
eq('margin', r.margin, 40); eq('new price', r.newPrice, 90); eq('new profit', r.newProfit, 30);
eq('extra % = d/(m-d)', r.extraPct, 100 / 3); eq('profit drop %', r.profitDropPct, 25);
eq('units needed', r.unitsNeeded, 400); eq('extra units', r.extraUnits, 100);
eq('profit now', r.profitNow, 12000); eq('profit same volume', r.profitSameVolume, 9000); eq('lost same volume', r.lostSameVolume, 3000);
// comprobación cruzada: con las unidades necesarias la ganancia total se iguala
eq('same total profit', r.unitsNeeded * r.newProfit, r.profitNow);
// margen 25% y descuento 10%: 10/15 = 66.7%
eq('25% margin, 10% off', compute({ price: 100, cost: 75, discount: 10 }).extraPct, 200 / 3);
// el descuento sube la exigencia más que proporcionalmente
eq('20% off on 40% margin -> 100% more', compute({ price: 100, cost: 60, discount: 20 }).extraPct, 100);
// descuento igual al margen: imposible; mayor: pérdida
r = compute({ price: 100, cost: 60, discount: 40 }); yes('discount = margin is not feasible', r.feasible === false && r.extraPct === undefined);
r = compute({ price: 100, cost: 60, discount: 50 }); yes('discount > margin loses per sale', r.feasible === false && r.newProfit < 0);
// descuento 0: nada cambia
r = compute({ price: 100, cost: 60, discount: 0 }); eq('0% off needs 0 more', r.extraPct, 0); eq('0% off drop', r.profitDropPct, 0);
// costo 0: margen 100%
eq('cost 0, 50% off -> 100% more', compute({ price: 100, cost: 0, discount: 50 }).extraPct, 100);
// tabla
const t = table(100, 60); yes('table has 6 rows', t.length === 6);
yes('table 30% feasible, 40% not', t[5].feasible && !table(100, 60, [40])[0].feasible);
// bordes
yes('no price', compute({ price: 0, cost: 5, discount: 10 }).error === 'no_price');
yes('negative cost', compute({ price: 10, cost: -1, discount: 10 }).error === 'bad_cost');
yes('cost >= price', compute({ price: 10, cost: 10, discount: 10 }).error === 'no_profit');
yes('discount 100', compute({ price: 10, cost: 5, discount: 100 }).error === 'bad_discount');
yes('negative discount', compute({ price: 10, cost: 5, discount: -5 }).error === 'bad_discount');
yes('empty discount', compute({ price: 10, cost: 5, discount: '' }).error === 'bad_discount' || compute({ price: 10, cost: 5, discount: '' }).discount === 0);
yes('no units -> no monthly figures', compute({ price: 10, cost: 5, discount: 10 }).profitNow === undefined);
console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); process.exit(bad ? 1 : 0);
