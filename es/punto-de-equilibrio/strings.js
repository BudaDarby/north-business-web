/* Textos en español de la calculadora. app.js lee window.BE_T. {0},{1}... los rellena fmt(). */
window.BE_T = {
  locale: 'es-SV', unitFallback: 'ventas', defaultName: 'Café', newProduct: 'Producto',
  lName: 'Nombre', lPrice: 'Precio', lCost: 'Costo variable', lShare: '% de las ventas', rmAria: 'Quitar producto', rmTitle: 'Quitar',
  chCosts: 'Costos (empiezan en {0})', chRevenue: 'Ingresos', chLoss: 'PÉRDIDA', chProfit: 'GANANCIA',
  chAria: 'Gráfico: costos e ingresos se cruzan en {0} {1}',
  needPrice: 'Agrega un precio y un costo variable para empezar.',
  losesTitle: 'Cada venta pierde dinero.',
  losesBody: 'Tu costo variable ({0}) es tan alto como tu precio ({1}). Ninguna cantidad de ventas cubrirá tus costos fijos. Primero sube el precio o baja el costo por venta.',
  needFixedTitle: 'Agrega tus costos fijos para ver tu punto de equilibrio.',
  needFixedBody: 'Alquiler, cuotas de préstamos, software, seguros y tu propio pago si quieres sacar uno.',
  beAt: 'Llegas al punto de equilibrio con', perMonth: '{0} al mes', perDay: '{0} por día de trabajo', salesPerMonth: 'en ventas al mes',
  contribution: 'de contribución por venta ({0}%)', fixedOnly: 'de costos fijos', fixedWithPay: 'de costos fijos, con tu pago',
  withoutPay: 'Sin tu propio pago pensarías que llegas al equilibrio con <b>{0}</b> {1}. El número real es <b>{2}</b>.',
  noPay: 'Tu propio pago no está en estos números. Si quieres pagarte, agrégalo en el paso 2 y mira cómo se mueve el punto de equilibrio.',
  shareScaled: 'Los porcentajes de tus productos suman {0}%. Se ajustaron a 100%.',
  target: 'Para ganar <b>{0}</b> al mes necesitas <b>{1}</b> {2} ({3} por día).',
  earn: 'Con <b>{0}</b> {1} ganas <b>{2}</b>. Estás {3}% por encima del equilibrio. Si las ventas bajaran 20%, la ganancia sería <b>{4}</b>.',
  lose: 'Con <b>{0}</b> {1} pierdes <b>{2}</b> al mes. Te faltan {3} {1} para llegar al equilibrio.'
};
