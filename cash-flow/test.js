const { compute } = require('./calc.js');
let bad = 0;
function eq(label, got, want) { const ok = Math.abs(got - want) < 1e-6; if (!ok) bad++; console.log((ok ? 'ok  ' : 'FAIL') + ' ' + label, got, ok ? '' : '(want ' + want + ')'); }
function yes(label, c) { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + label); }
// catering: 3000 en caja, vende 6000, cuesta 4000, cobra 2 meses después
const rosa = { cash: 3000, sales: 6000, goods: 4000, later: 100, delay: 2 };
let r = compute(rosa);
eq('profit', r.profit, 2000); eq('month 1', r.rows[0].balance, -1000); eq('month 2', r.rows[1].balance, -5000); eq('month 3', r.rows[2].balance, -3000);
eq('lowest', r.lowest, -5000); eq('lowest month', r.lowestMonth, 2); eq('first negative', r.firstNegative, 1); eq('needed', r.needed, 5000);
// con 50% de anticipo nunca queda en rojo
r = compute(Object.assign({}, rosa, { later: 50 }));
eq('deposit month 1', r.rows[0].balance, 2000); eq('deposit lowest', r.lowest, 1000); eq('deposit needed', r.needed, 0);
// carpintero: triplica pedidos, cobra un mes después, le deben 5000
const owen = { cash: 1000, sales: 15000, goods: 9000, later: 100, delay: 1, owed: 5000 };
r = compute(owen);
eq('owen month 1', r.rows[0].balance, -3000); eq('owen month 2', r.rows[1].balance, 3000);
r = compute(Object.assign({}, owen, { later: 60 }));
eq('owen deposit month 1', r.rows[0].balance, 3000);
eq('supplier later', compute({ cash: 0, sales: 10, goods: 6, later: 0, supplier: 1 }).rows[0].balance, 10);
eq('growth month 2 sales', compute({ cash: 0, sales: 100, goods: 0, later: 0, growth: 10 }).rows[1].moneyIn, 110);
yes('six months', compute(rosa).rows.length === 6);
yes('paid on the spot', compute({ cash: 0, sales: 10, goods: 5, delay: 0 }).rows[0].balance === 5);
yes('no cash', compute({ cash: '', sales: 10, goods: 5 }).error === 'bad_cash');
yes('no sales', compute({ cash: 1, sales: '', goods: 5 }).error === 'no_sales');
yes('bad costs', compute({ cash: 1, sales: 10, goods: '' }).error === 'bad_costs');
yes('bad share', compute({ cash: 1, sales: 10, goods: 5, later: 120 }).error === 'bad_terms');
console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); process.exit(bad ? 1 : 0);
