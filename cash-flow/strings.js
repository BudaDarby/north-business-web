/* English strings for the cash flow page. app.js reads window.CF_T. {0},{1}... are filled in by fmt(). */
window.CF_T = {
  locale: 'en-US',
  errCash: 'Add the cash you have today. Use 0 if you have none.',
  errSales: 'Add your sales per month to start.',
  errCosts: 'Add what those sales cost you. Use 0 if they cost nothing.',
  errTerms: 'Check the payment terms: the share paid later goes from 0 to 100.',
  headOut: 'You run out of cash in <b>month {0}</b>. At the lowest point you are <b>{1}</b> short.',
  headOk: 'Your cash holds. The lowest it gets is <b>{0}</b>, in month {1}.',
  kProfit: 'profit per month on paper', kLowest: 'lowest cash in 6 months', kNeeded: 'extra cash you would need', kFirst: 'first month in the red', never: 'none',
  losing: 'You also lose money on these sales. Fix the price or the costs first: more time will not solve it.',
  why: 'Why? Profit counts a sale the day you make it. Cash only counts it the day the money arrives, and your bills do not wait.',
  tableTitle: 'Your next 6 months',
  tMonth: 'Month', tIn: 'Money in', tOut: 'Money out', tCash: 'Cash left'
};
