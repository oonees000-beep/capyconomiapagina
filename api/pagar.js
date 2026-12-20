// Crea el cobro en Mercado Pago y manda al cliente directo a pagar
module.exports = async (req, res) => {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const site = 'https://' + host; // siempre la dirección real del sitio, no depende de variables
  try {
    const r = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + (process.env.MP_ACCESS_TOKEN || '').trim(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [{ title: 'Curso de animaciones con IA', quantity: 1, unit_price: 29999, currency_id: 'ARS' }],
        back_urls: { success: site + '/', failure: site + '/', pending: site + '/' },
        auto_return: 'approved',
        external_reference: 'curso-animaciones'
      })
    });
    const d = await r.json();
    if (!d.init_point) {
      res.status(500).send('No se pudo crear el pago. Respuesta de Mercado Pago: ' + JSON.stringify(d));
      return;
    }
    res.writeHead(302, { Location: d.init_point });
    res.end();
  } catch (e) {
    res.status(500).send('Error: ' + e.message);
  }
};
