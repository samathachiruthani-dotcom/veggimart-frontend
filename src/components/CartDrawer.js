import { useCart } from '../context/CartContext';
import { Btn, veggieEmoji } from './UI';

export default function CartDrawer({ open, onClose, onCheckout }) {
  const { items, increment, decrement, remove, subtotal, deliveryFee, total, count } = useCart();

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.45)',
          zIndex: 400, backdropFilter: 'blur(2px)',
        }}
      />

      {/* Drawer panel */}
      <div
        className="slide-in"
        style={{
          position: 'fixed', right: 0, top: 0, bottom: 0,
          width: 400, zIndex: 401,
          background: '#fff',
          display: 'flex', flexDirection: 'column',
          boxShadow: '-4px 0 40px rgba(0,0,0,0.18)',
        }}
      >
        {/* ── Header ── */}
        <div style={{
          background: 'var(--green-dark)',
          padding: '18px 22px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div>
            <h2 style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 900, fontFamily: "'Playfair Display',serif" }}>
              🛒 Your Cart
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem', marginTop: 2 }}>
              {count} item{count !== 1 ? 's' : ''} in bag
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff',
              width: 34, height: 34, borderRadius: 8, cursor: 'pointer',
              fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          >✕</button>
        </div>

        {/* ── Items ── */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 20px' }}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '64px 20px' }}>
              <div style={{ fontSize: '3.5rem', marginBottom: 12 }}>🛒</div>
              <p style={{ fontWeight: 700, color: 'var(--text-mid)', fontSize: '1rem' }}>Your cart is empty</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: 6 }}>
                Add fresh vegetables to get started!
              </p>
              <button
                onClick={onClose}
                style={{
                  marginTop: 20, background: 'var(--green-main)', color: '#fff',
                  border: 'none', padding: '10px 24px', borderRadius: 10,
                  fontFamily: "'Nunito',sans-serif", fontWeight: 700, cursor: 'pointer',
                }}
              >
                Browse Products
              </button>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 0', borderBottom: '1px solid var(--border)',
              }}>
                {/* Emoji */}
                <div style={{
                  width: 48, height: 48, borderRadius: 10,
                  background: 'var(--green-ultra)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.6rem', flexShrink: 0,
                }}>
                  {veggieEmoji(item.name)}
                </div>

                {/* Name + price */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-dark)', marginBottom: 2 }}>
                    {item.name}
                  </p>
                  <p style={{ color: 'var(--green-main)', fontWeight: 700, fontSize: '0.85rem' }}>
                    ₹{(item.price * item.qty).toFixed(2)}
                    <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.75rem', marginLeft: 4 }}>
                      (₹{item.price}/kg)
                    </span>
                  </p>
                </div>

                {/* Qty controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <QtyBtn onClick={() => decrement(item.id)}>−</QtyBtn>
                  <span style={{ fontWeight: 800, minWidth: 22, textAlign: 'center', fontSize: '0.95rem' }}>
                    {item.qty}
                  </span>
                  <QtyBtn onClick={() => increment(item.id)} plus>+</QtyBtn>
                </div>

                {/* Remove */}
                <button
                  onClick={() => remove(item.id)}
                  style={{
                    background: 'rgba(231,76,60,0.08)', border: 'none', color: 'var(--red)',
                    width: 28, height: 28, borderRadius: 7, cursor: 'pointer',
                    fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(231,76,60,0.18)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(231,76,60,0.08)'}
                  title="Remove"
                >✕</button>
              </div>
            ))
          )}
        </div>

        {/* ── Footer (only when cart has items) ── */}
        {items.length > 0 && (
          <div style={{
            padding: '16px 20px',
            borderTop: '2px solid var(--border)',
            background: '#fff',
            flexShrink: 0,
          }}>
            {/* Price breakdown */}
            <div style={{ marginBottom: 12 }}>
              <Row label="Subtotal" value={`₹${subtotal.toFixed(2)}`} />
              <Row
                label="Delivery"
                value={deliveryFee === 0 ? '🎉 FREE' : `₹${deliveryFee}`}
                valueStyle={{ color: deliveryFee === 0 ? 'var(--green-main)' : 'var(--text-dark)', fontWeight: 700 }}
              />
              {deliveryFee > 0 && (
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Add ₹{(500 - subtotal).toFixed(0)} more for FREE delivery!
                </p>
              )}
            </div>

            {/* Total */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '10px 0', borderTop: '1.5px solid var(--border)', marginBottom: 14,
            }}>
              <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-dark)' }}>Total</span>
              <span style={{
                fontFamily: "'Playfair Display',serif",
                fontSize: '1.5rem', fontWeight: 900, color: 'var(--green-dark)',
              }}>
                ₹{total.toFixed(2)}
              </span>
            </div>

            {/* ✅ CHECKOUT BUTTON */}
            <Btn
              variant="primary"
              fullWidth
              onClick={onCheckout}
              style={{ padding: '14px', fontSize: '1rem', borderRadius: 12 }}
            >
              Proceed to Checkout →
            </Btn>

            {/* ✅ Continue Shopping back link */}
            <button onClick={onClose} style={{
              width: '100%', marginTop: 10, background: 'none', border: 'none',
              color: 'var(--text-soft)', fontSize: '0.88rem', fontWeight: 600,
              cursor: 'pointer', padding: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              fontFamily: "'Nunito',sans-serif",
            }}>
              ← Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function QtyBtn({ children, onClick, plus }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 28, height: 28, borderRadius: 7, border: 'none', cursor: 'pointer',
        background: plus ? 'var(--green-main)' : 'var(--green-ultra)',
        color: plus ? '#fff' : 'var(--green-dark)',
        fontWeight: 900, fontSize: '1rem',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 0.15s',
        flexShrink: 0,
      }}
      onMouseEnter={e => e.currentTarget.style.background = plus ? 'var(--green-deep)' : 'var(--green-pale)'}
      onMouseLeave={e => e.currentTarget.style.background = plus ? 'var(--green-main)' : 'var(--green-ultra)'}
    >
      {children}
    </button>
  );
}

function Row({ label, value, valueStyle = {} }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.86rem' }}>
      <span style={{ color: 'var(--text-soft)' }}>{label}</span>
      <span style={{ color: 'var(--text-dark)', fontWeight: 600, ...valueStyle }}>{value}</span>
    </div>
  );
}
