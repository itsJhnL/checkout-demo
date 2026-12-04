const SUBTOTAL = 60.0;
const money = (n) => `$${n.toFixed(2)}`;

const form = document.getElementById('coupon-form');
const input = document.getElementById('coupon');
const message = document.getElementById('coupon-message');

function showMessage(text, kind) {
  message.textContent = text;
  message.className = kind;
}

function applyDiscount(percentOff) {
  const discount = (SUBTOTAL * percentOff) / 100;
  document.getElementById('discount').textContent = `–${money(discount)}`;
  document.getElementById('total').textContent = money(SUBTOTAL - discount);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const code = input.value.trim();

  // Analytics must never block checkout (the script may be missing or blocked).
  try {
    window.trackEvent?.('coupon_apply_clicked', { code });
  } catch {}

  if (!code) return showMessage('Enter a coupon code.', 'err');

  try {
    const res = await fetch('/api/coupon', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    if (!res.ok) return showMessage(data.error || 'Could not apply coupon.', 'err');
    applyDiscount(data.percentOff);
    showMessage(`Coupon ${code.toUpperCase()} applied: ${data.percentOff}% off.`, 'ok');
  } catch {
    showMessage('Network error. Please try again.', 'err');
  }
});
