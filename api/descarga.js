// Verifica con Mercado Pago que el pago esté aprobado y recién ahí entrega los links
module.exports = async (req, res) => {
  const id = String(req.query.payment_id || '').replace(/\D/g, '');
  if (!id) { res.status(400).json({ error: 'falta payment_id' }); return; }
  const r = await fetch('https://api.mercadopago.com/v1/payments/' + id, {
    headers: { Authorization: 'Bearer ' + process.env.MP_ACCESS_TOKEN }
  });
  const p = await r.json();
  const ok = p.status === 'approved' && p.external_reference === 'curso-animaciones' && p.transaction_amount >= (Number(process.env.PRECIO) || 29999);
  if (!ok) { res.status(402).json({ error: 'pago no aprobado' }); return; }
  res.setHeader('Cache-Control', 'no-store');
  res.json({ pdf: process.env.URL_PDF, zip: process.env.URL_ZIP });
};
