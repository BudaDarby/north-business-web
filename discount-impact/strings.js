/* English strings for the discount impact page. app.js reads window.DI_T. {0},{1}... are filled in by fmt(). */
window.DI_T = {
  locale: 'en-US',
  errPrice: 'Add your selling price to start.',
  errCost: 'Add what one unit costs you. Use 0 if it costs nothing.',
  errNoProfit: 'Your cost is as high as your price, so there is no profit to protect. Check the two numbers.',
  errDiscount: 'Use a discount between 0 and 99.9.',
  headOk: 'A <b>{0}</b> discount means you must sell <b>{1} more</b> just to earn the same profit.',
  headZero: 'With no discount, nothing changes. Try a number above 0.',
  headNo: 'A <b>{0}</b> discount takes <b>all</b> your profit. No amount of extra sales fixes that.',
  headLoss: 'A <b>{0}</b> discount makes you lose <b>{1}</b> on every sale. More sales means a bigger loss.',
  kNewPrice: 'new price', kNewProfit: 'profit per sale now', kDrop: 'profit per sale lost', kMargin: 'your margin today',
  barBefore: 'Before', barAfter: 'After',
  barCost: 'Cost', barProfit: 'Profit', barDiscount: 'Discount',
  barAria: 'Two bars. Before: of a price of {0}, {1} is cost and {2} is profit. After the discount: price {3}, profit {4}.',
  month: 'At {0} sales a month you earn <b>{1}</b> today. At the new price with the same sales you would earn <b>{2}</b>: <b>{3}</b> less.',
  monthNeed: ' To get back to {0} you need about <b>{1}</b> sales a month, which is {2} more.',
  max: 'Your margin is {0}. A discount that size leaves zero profit, so treat it as your ceiling.',
  why: 'Why so many? A discount comes straight out of your profit, not out of your cost. If you keep 40 cents of every dollar, a 10-cent discount takes a quarter of what you keep.',
  tableTitle: 'Quick table for your numbers',
  tDiscount: 'Discount', tExtra: 'Extra sales needed', tProfit: 'Profit per sale',
  tNo: 'Not possible'
};
