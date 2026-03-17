import { useState } from 'react';
import { checkoutOrder, payForOrder } from '../api/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Input, Btn, ErrorBox, Spinner, veggieEmoji } from '../components/UI';

export default function CheckoutPage({ setPage }) {
  const { items, subtotal, deliveryFee, total, clear } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();

  // CheckoutDto fields: userId, customerName, phoneNumber, deliveryAddress
  const [form, setForm] = useState({
    customerName: user?.username || '',
    phoneNumber: '',
    deliveryAddress: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');

  // PaymentDto fields: paymentMethod, transactionId
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [transactionId, setTransactionId] = useState('');

  const [step, setStep]     = useState(1); // 1=address, 2=payment, 3=success
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };

  const validateStep1 = () => {
    const e = {};
    if (!form.customerName.trim())    e.customerName    = 'Name is required';
    if (!/^\d{10}$/.test(form.phoneNumber)) e.phoneNumber = 'Enter valid 10-digit phone';
    if (!form.deliveryAddress.trim()) e.deliveryAddress = 'Delivery address is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePlaceOrder = async () => {
    setApiError('');
    if (!user) { toast('Please login first', 'error'); setPage('auth'); return; }

    // Guard: userId must exist — if null, backend login needs to return userId
    if (!user.id) {
      setApiError('Session error: userId is missing. Please logout and login again.');
      return;
    }

    setLoading(true);
    try {
      // NOTE: Cart items were already synced to backend when user clicked "Add to Cart"
      // We do NOT re-sync here to avoid duplicate cart entries

      // Checkout — CheckoutDto: { userId, customerName, phoneNumber, deliveryAddress }
      const { data } = await checkoutOrder(
        user.id,
        form.customerName.trim(),
        form.phoneNumber.trim(),
        form.deliveryAddress.trim(),
      );
      const oid = data?.id || data?.orderId || data?.order?.id || null;
      setOrderId(oid);

      // Payment — PaymentDto: { paymentMethod, transactionId }
      if (oid) {
        const txId = paymentMethod === 'UPI'
          ? (transactionId.trim() || `UPI${Date.now()}`)
          : '';
        await payForOrder(oid, paymentMethod, txId);
      }

      clear();
      setStep(3);
    } catch (e) {
      const msg = e.response?.data?.message || e.response?.data || 'Order failed. Please try again.';
      setApiError(typeof msg === 'string' ? msg : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3: Success ──
  if (step === 3) {
    return (
      <div style={{
        minHeight: 'calc(100vh - 64px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 40, background: 'var(--bg)',
      }}>
        <div className="pop-in" style={{
          background: '#fff', borderRadius: 24, padding: '52px 44px',
          textAlign: 'center', maxWidth: 460, width: '100%',
          boxShadow: 'var(--shadow-lg)',
        }}>
          <div style={{ fontSize: '4rem', marginBottom: 16, animation: 'bounce 0.6s' }}>🎉</div>
          <h2 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--green-dark)', marginBottom: 10 }}>
            Order Placed!
          </h2>
          <p style={{ color: 'var(--text-soft)', marginBottom: 8, lineHeight: 1.75 }}>
            Thank you, {form.customerName}!<br />
            Your fresh vegetables are on the way.<br />
            <strong>Expected in 2 hours.</strong>
          </p>
          {orderId && (
            <div style={{
              background: 'var(--green-ultra)', borderRadius: 10, padding: '10px 18px',
              display: 'inline-block', marginBottom: 24,
            }}>
              <span style={{ color: 'var(--text-soft)', fontSize: '0.83rem' }}>Order ID: </span>
              <span style={{ color: 'var(--green-dark)', fontWeight: 800 }}>#{orderId}</span>
            </div>
          )}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Btn variant="primary" onClick={() => setPage('orders')}>View My Orders 📦</Btn>
            <Btn variant="secondary" onClick={() => setPage('home')}>Shop More 🛒</Btn>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1080, margin: '0 auto', padding: '40px 24px', minHeight: 'calc(100vh - 64px)' }}>
      {/* Page title */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 900, color: 'var(--green-dark)' }}>Checkout</h1>
        <p style={{ color: 'var(--text-soft)', fontSize: '0.88rem', marginTop: 4 }}>
          Complete your order details below
        </p>
      </div>

      {/* Step indicators */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 32, maxWidth: 320 }}>
        {[['1','Delivery Info'], ['2','Payment']].map(([n, label], i, arr) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: step >= +n ? 'var(--green-main)' : 'var(--border)',
                color: step >= +n ? '#fff' : 'var(--text-muted)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: '0.85rem', transition: 'all 0.3s',
              }}>{step > +n ? '✓' : n}</div>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: step >= +n ? 'var(--green-main)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>{label}</span>
            </div>
            {i < arr.length - 1 && (
              <div style={{ flex: 1, height: 2, background: step > 1 ? 'var(--green-main)' : 'var(--border)', margin: '0 6px', marginBottom: 18 }} />
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        {/* Left */}
        <div>
          <ErrorBox msg={apiError} />

          {/* Step 1 – Delivery Info */}
          {step === 1 && (
            <div className="fade-up" style={{ background: '#fff', borderRadius: 16, padding: '26px', boxShadow: 'var(--shadow)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--green-dark)', marginBottom: 20, display: 'flex', gap: 8 }}>
                📍 Delivery Information
              </h3>
              {/* customerName */}
              <Input
                label="Full Name"
                placeholder="Your full name"
                value={form.customerName}
                onChange={e => set('customerName', e.target.value)}
                error={errors.customerName}
              />
              {/* phoneNumber */}
              <Input
                label="Phone Number"
                placeholder="10-digit mobile number"
                value={form.phoneNumber}
                onChange={e => set('phoneNumber', e.target.value.replace(/\D/g, '').slice(0, 10))}
                error={errors.phoneNumber}
                maxLength={10}
              />
              {/* deliveryAddress */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', marginBottom: 7, fontWeight: 700, fontSize: '0.84rem', color: 'var(--text-mid)' }}>
                  Delivery Address
                </label>
                <textarea
                  placeholder="House no, Street, Area, City, Pincode..."
                  value={form.deliveryAddress}
                  onChange={e => set('deliveryAddress', e.target.value)}
                  rows={3}
                  style={{
                    width: '100%', padding: '12px 15px',
                    border: `2px solid ${errors.deliveryAddress ? 'var(--red)' : 'var(--border)'}`,
                    borderRadius: 10, fontSize: '0.95rem',
                    fontFamily: "'Nunito',sans-serif", outline: 'none',
                    background: 'var(--green-ultra)', resize: 'vertical',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--green-main)'}
                  onBlur={e => e.target.style.borderColor = errors.deliveryAddress ? 'var(--red)' : 'var(--border)'}
                />
                {errors.deliveryAddress && <p style={{ color: 'var(--red)', fontSize: '0.78rem', marginTop: 5, fontWeight: 600 }}>{errors.deliveryAddress}</p>}
              </div>

              <Btn variant="primary" fullWidth onClick={() => validateStep1() && setStep(2)}
                style={{ padding: '14px', fontSize: '0.97rem', borderRadius: 12 }}>
                Continue to Payment →
              </Btn>
            </div>
          )}

          {/* Step 2 – Payment */}
          {step === 2 && (
            <div className="fade-up" style={{ background: '#fff', borderRadius: 16, padding: '26px', boxShadow: 'var(--shadow)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--green-dark)', marginBottom: 20, display: 'flex', gap: 8 }}>
                💳 Payment Method
              </h3>

              {/* Payment options — PaymentDto.paymentMethod: "UPI" or "COD" */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 22 }}>
                {[
                  { k: 'UPI',  icon: '📱', label: 'UPI Payment',       sub: 'PhonePe / GPay / Paytm' },
                  { k: 'COD',  icon: '💵', label: 'Cash on Delivery',  sub: 'Pay when you receive' },
                ].map(m => (
                  <div key={m.k} onClick={() => setPaymentMethod(m.k)} style={{
                    border: `2px solid ${paymentMethod === m.k ? 'var(--green-main)' : 'var(--border)'}`,
                    borderRadius: 12, padding: '15px', cursor: 'pointer', transition: 'all 0.2s',
                    background: paymentMethod === m.k ? 'var(--green-ultra)' : '#fff',
                    position: 'relative',
                  }}>
                    {paymentMethod === m.k && (
                      <span style={{
                        position: 'absolute', top: 9, right: 9,
                        background: 'var(--green-main)', color: '#fff', borderRadius: '50%',
                        width: 18, height: 18, fontSize: '0.65rem', fontWeight: 900,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>✓</span>
                    )}
                    <div style={{ fontSize: '1.8rem', marginBottom: 6 }}>{m.icon}</div>
                    <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-dark)' }}>{m.label}</div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: 2 }}>{m.sub}</div>
                  </div>
                ))}
              </div>

              {/* Transaction ID for UPI — PaymentDto.transactionId */}
              {paymentMethod === 'UPI' && (
                <Input
                  label="UPI Transaction ID (optional)"
                  placeholder="e.g. UPI123456789"
                  value={transactionId}
                  onChange={e => setTransactionId(e.target.value)}
                />
              )}

              {/* Address summary */}
              <div style={{ background: 'var(--green-ultra)', borderRadius: 10, padding: '12px 15px', marginBottom: 20 }}>
                <p style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--green-main)', marginBottom: 4 }}>📍 Delivering to:</p>
                <p style={{ color: 'var(--text-mid)', fontSize: '0.86rem', lineHeight: 1.6 }}>
                  {form.customerName} • {form.phoneNumber}<br />{form.deliveryAddress}
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <Btn variant="ghost" onClick={() => setStep(1)} style={{ padding: '13px 22px', borderRadius: 12 }}>
                  ← Back
                </Btn>
                {/* ✅ PLACE ORDER BUTTON */}
                <Btn variant="primary" fullWidth disabled={loading} onClick={handlePlaceOrder}
                  style={{ padding: '13px', fontSize: '0.97rem', borderRadius: 12 }}>
                  {loading
                    ? <><Spinner /> Placing Order...</>
                    : `Place Order — ₹${total.toFixed(2)} →`
                  }
                </Btn>
              </div>
            </div>
          )}
        </div>

        {/* Right – Order summary */}
        <div style={{ background: '#fff', borderRadius: 16, padding: '22px', boxShadow: 'var(--shadow)', position: 'sticky', top: 80 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--green-dark)', marginBottom: 16 }}>🧾 Order Summary</h3>

          <div style={{ maxHeight: 260, overflowY: 'auto', marginBottom: 14 }}>
            {items.map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--green-ultra)' }}>
                <span style={{ fontSize: '1.35rem' }}>{veggieEmoji(item.name)}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-dark)' }}>{item.name}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>× {item.qty} kg</p>
                </div>
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--green-main)', flexShrink: 0 }}>
                  ₹{(item.price * item.qty).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {[['Subtotal', `₹${subtotal.toFixed(2)}`], ['Delivery', deliveryFee === 0 ? 'FREE 🎉' : `₹${deliveryFee}`]].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7, fontSize: '0.85rem', color: 'var(--text-soft)' }}>
              <span>{k}</span>
              <span style={{ color: k === 'Delivery' && deliveryFee === 0 ? 'var(--green-main)' : 'var(--text-dark)', fontWeight: 700 }}>{v}</span>
            </div>
          ))}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '2px solid var(--border)', marginTop: 6 }}>
            <span style={{ fontWeight: 800, color: 'var(--text-dark)' }}>Total</span>
            <span style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.45rem', fontWeight: 900, color: 'var(--green-dark)' }}>
              ₹{total.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
