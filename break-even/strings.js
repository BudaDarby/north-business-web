/* English strings for the break-even page. app.js reads window.BE_T. {0},{1}... are filled in by fmt(). */
window.BE_T = {
  locale: 'en-US', unitFallback: 'sales', defaultName: 'Coffee', newProduct: 'Product',
  lName: 'Name', lPrice: 'Price', lCost: 'Variable cost', lShare: '% of sales', rmAria: 'Remove product', rmTitle: 'Remove',
  chCosts: 'Costs (start at {0})', chRevenue: 'Revenue', chLoss: 'LOSS', chProfit: 'PROFIT',
  chAria: 'Chart: costs and revenue cross at {0} {1}',
  needPrice: 'Add a price and a variable cost to start.',
  losesTitle: 'Each sale loses money.',
  losesBody: 'Your variable cost ({0}) is as high as your price ({1}). No number of sales will cover your fixed costs. Raise the price or lower the cost per sale first.',
  needFixedTitle: 'Add your fixed costs to see your break-even point.',
  needFixedBody: 'Rent, lease, loan payments, software, insurance, and your own pay if you want to take one.',
  beAt: 'You break even at', perMonth: '{0} per month', perDay: '{0} per working day', salesPerMonth: 'in sales per month',
  contribution: 'contribution per sale ({0}%)', fixedOnly: 'fixed costs', fixedWithPay: 'fixed costs incl. your pay',
  withoutPay: 'Without your own pay you would think you break even at <b>{0}</b> {1}. The real number is <b>{2}</b>.',
  noPay: 'Your own pay is not in these numbers. If you want to pay yourself, add it in step 2 and watch the break-even point move.',
  shareScaled: 'Your product shares add up to {0}%. They were scaled to 100%.',
  target: 'To earn <b>{0}</b> a month you need <b>{1}</b> {2} ({3} per day).',
  earn: 'At <b>{0}</b> {1} you earn <b>{2}</b>. You are {3}% above break-even. If sales fell 20%, profit would be <b>{4}</b>.',
  lose: 'At <b>{0}</b> {1} you lose <b>{2}</b> a month. You are {3} {1} short of break-even.'
};
