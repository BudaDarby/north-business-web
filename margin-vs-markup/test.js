const { compute } = require('./calc.js');
let bad = 0;
function eq(label, got, want) { const ok = Math.abs(got - want) < 1e-6; if (!ok) bad++; console.log((ok ? 'ok  ' : 'FAIL') + ' ' + label, got, ok ? '' : '(want ' + want + ')'); }
let r = compute({ cost: 10, field: 'markup', value: 50 });
eq('50% markup -> price', r.price, 15); eq('profit', r.profit, 5); eq('margin of 50% markup', r.margin, 100 / 3); eq('markup echoed', r.markup, 50);
r = compute({ cost: 10, field: 'margin', value: 50 });
eq('50% margin -> price', r.price, 20); eq('markup of 50% margin', r.markup, 100);
r = compute({ cost: 10, field: 'margin', value: 30 });
eq('30% margin -> price', r.price, 100 / 7); eq('markup of 30% margin', r.markup, 300 / 7);
r = compute({ cost: 10, field: 'price', value: 12 });
eq('price 12: markup', r.markup, 20); eq('price 12: margin', r.margin, 100 / 6);
// el error clásico: 30% de recargo creyendo que es 30% de margen
r = compute({ cost: 10, field: 'markup', value: 30, units: 800 });
eq('mistake real margin', r.mistake.realMargin, 30 / 1.3); eq('price for true 30% margin', r.mistake.priceForMargin, 14.29);
eq('markup needed for 30% margin', r.mistake.markupForMargin, 300 / 7); eq('gap per sale', r.mistake.gapPerSale, 1.29); eq('gap per month', r.mistake.gapPerMonth, 1032);
// los números de los vídeos de Ben y Tess
eq('Ben: 1,000 shirts', compute({ cost: 10, field: 'markup', value: 30, units: 1000 }).mistake.gapPerMonth, 1290);
eq('Tess: price for 50% margin', compute({ cost: 20, field: 'markup', value: 50 }).mistake.priceForMargin, 40);
// ida y vuelta: margen -> precio -> margen
r = compute({ cost: 37.5, field: 'margin', value: 42 }); eq('round trip margin', compute({ cost: 37.5, field: 'price', value: r.price }).margin, 42);
// bordes
console.log(compute({ cost: 0, field: 'markup', value: 20 }).error === 'no_cost' ? 'ok   no cost flagged' : (bad++, 'FAIL no cost'));
console.log(compute({ cost: 10, field: 'margin', value: 100 }).error === 'margin_too_high' ? 'ok   100% margin flagged' : (bad++, 'FAIL margin 100'));
console.log(compute({ cost: 10, field: 'markup', value: -5 }).error === 'bad_value' ? 'ok   negative flagged' : (bad++, 'FAIL negative'));
console.log(compute({ cost: 10, field: 'price', value: 0 }).error === 'bad_value' ? 'ok   zero price flagged' : (bad++, 'FAIL zero price'));
console.log(compute({ cost: 10, field: 'price', value: 8 }).profit === -2 ? 'ok   selling below cost gives loss' : (bad++, 'FAIL below cost'));
console.log(compute({ cost: 10, field: 'markup', value: 0 }).mistake === undefined ? 'ok   no mistake panel at 0%' : (bad++, 'FAIL mistake at 0'));
console.log(compute({ cost: 10, field: 'markup', value: 150 }).mistake === undefined ? 'ok   no mistake panel above 100%' : (bad++, 'FAIL mistake at 150'));
console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); process.exit(bad ? 1 : 0);
