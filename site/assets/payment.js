// Payment module. To go live with Razorpay:
//   1. Set PAYMENT_MODE to 'razorpay' and put your publishable Key ID below (never the Key Secret).
//   2. Add two server endpoints (for example Vercel functions):
//        POST /api/create-order    body {items:[{id, qty}]}  -> {orderId, amount}   (amount in paise)
//        POST /api/verify-payment  body: Razorpay's response -> {verified: true}
//      The server must work out the amount from its own price list and check the payment signature.
//      Never trust a price or a "paid" message that comes from the browser.
const PAYMENT_MODE = 'demo';   // 'demo' | 'razorpay'
const RAZORPAY_KEY_ID = '';    // e.g. 'rzp_live_xxxxxxxx'

window.Payment = (() => {
  const post = async (url, body) => {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error('The payment server is not set up or did not respond.');
    return res.json();
  };
  const loadScript = src => new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => fail(new Error('Could not load Razorpay.'));
    document.head.append(s);
  });

  async function demo(order) {
    await new Promise(ok => setTimeout(ok, 900));
    return { paymentId: 'DEMO-' + Math.random().toString(36).slice(2, 10).toUpperCase() };
  }

  async function razorpay(order) {
    if (!RAZORPAY_KEY_ID) throw new Error('Razorpay Key ID is missing in payment.js.');
    await loadScript('https://checkout.razorpay.com/v1/checkout.js');
    const server = await post('/api/create-order', { items: order.lines.map(l => ({ id: l.id, qty: l.qty })) });
    return new Promise((ok, fail) => {
      new window.Razorpay({
        key: RAZORPAY_KEY_ID, order_id: server.orderId, amount: server.amount, currency: 'INR',
        name: order.seller, description: order.id,
        prefill: { name: order.customer.name, email: order.customer.email, contact: order.customer.phone },
        modal: { ondismiss: () => fail(new Error('Payment was cancelled.')) },
        handler: async response => {
          try {
            const result = await post('/api/verify-payment', response);
            if (!result.verified) throw new Error('Payment could not be verified.');
            ok({ paymentId: response.razorpay_payment_id });
          } catch (e) { fail(e); }
        }
      }).open();
    });
  }

  return { mode: PAYMENT_MODE, pay: order => (PAYMENT_MODE === 'razorpay' ? razorpay : demo)(order) };
})();
