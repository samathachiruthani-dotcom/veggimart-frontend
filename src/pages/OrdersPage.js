import { useState, useEffect } from 'react';
import { getUserOrders, payForOrder, createRazorpayOrder, verifyRazorpayPayment } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Btn, Spinner } from '../components/UI';

const STATUS = {
  PENDING:   { bg:'#fff3e0', color:'#e65100', dot:'#ff9800', label:'⏳ Pending Payment' },
  PAID:      { bg:'#e8f5e9', color:'#2e7d32', dot:'#4caf50', label:'✅ Paid'            },
  SHIPPED:   { bg:'#e3f2fd', color:'#1565c0', dot:'#2196f3', label:'🚚 Shipped'         },
  DELIVERED: { bg:'#e8f5e9', color:'#1b5e20', dot:'#388e3c', label:'📦 Delivered'       },
  COD:       { bg:'#f3e5f5', color:'#6a1b9a', dot:'#9c27b0', label:'💵 Cash on Delivery'},
};
const getStatus = (s) => STATUS[(s||'').toUpperCase()] || STATUS.PENDING;

// ── Load Razorpay script once ──────────────────────────────────────────────
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function OrdersPage({ setPage }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [payingId, setPayingId] = useState(null);

  useEffect(() => {
    if (!user?.id) { setLoading(false); return; }
    // ✅ FIXED: using correct /orders/user/ endpoint
    getUserOrders(user.id)
      .then(({ data }) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user]);

  // ── Razorpay payment ──────────────────────────────────────────────────────
  const handleRazorpayPay = async (order) => {
    setPayingId(order.id);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) { toast('Razorpay failed to load. Check internet.', 'error'); return; }

      // 1. Create Razorpay order on backend
      const { data: rpOrder } = await createRazorpayOrder(
        Math.round(order.totalAmount * 100), // paise
        order.id
      );

      // 2. Open Razorpay checkout
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID, // set in .env
        amount: rpOrder.amount,
        currency: rpOrder.currency || 'INR',
        name: 'VeggieMart',
        description: `Order #${order.id}`,
        order_id: rpOrder.id,
        prefill: {
          name:    order.customerName  || user.username,
          contact: order.phoneNumber   || '',
          email:   user.email          || '',
        },
        theme: { color: '#2d7a4f' },
        handler: async (response) => {
          // 3. Verify on backend
          try {
            await verifyRazorpayPayment({
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              orderId:             order.id,
            });
            setOrders(prev => prev.map(o =>
              o.id === order.id ? { ...o, status: 'PAID' } : o
            ));
            toast('🎉 Payment successful! Order confirmed.');
          } catch {
            toast('Payment verification failed. Contact support.', 'error');
          }
        },
        modal: { ondismiss: () => toast('Payment cancelled.', 'warn') },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (e) {
      toast('Payment failed. Please try again.', 'error');
    } finally {
      setPayingId(null);
    }
  };

  // ── COD confirm ────────────────────────────────────────────────────────────
  const handleCodConfirm = async (orderId) => {
    setPayingId(orderId);
    try {
      await payForOrder(orderId, 'COD', '');
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'COD' } : o));
      toast('COD order confirmed! Pay when delivered. 💵');
    } catch {
      toast('Failed to confirm order.', 'error');
    } finally {
      setPayingId(null);
    }
  };

  if (!user) return (
    <div style={{ textAlign:'center', padding:'100px 20px' }}>
      <div style={{ fontSize:'3.2rem', marginBottom:14 }}>🔒</div>
      <h2 style={{ color:'var(--green-dark)', marginBottom:10 }}>Login Required</h2>
      <p style={{ color:'var(--text-soft)', marginBottom:24 }}>Please login to see your orders</p>
      <Btn variant="primary" onClick={() => setPage('auth')}>Login / Register</Btn>
    </div>
  );

  return (
    <div style={{ maxWidth:820, margin:'0 auto', padding:'44px 24px' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:32, flexWrap:'wrap', gap:14 }}>
        <div>
          <h1 style={{ fontSize:'1.9rem', fontWeight:900, color:'var(--green-dark)' }}>My Orders 📦</h1>
          <p style={{ color:'var(--text-soft)', fontSize:'0.86rem', marginTop:4 }}>
            {loading ? 'Loading...' : `${orders.length} order${orders.length !== 1 ? 's' : ''} placed`}
          </p>
        </div>
        <Btn variant="secondary" onClick={() => setPage('home')}>+ Shop More</Btn>
      </div>

      {/* Loading */}
      {loading && [1,2,3].map(i => (
        <div key={i} style={{ background:'#fff', borderRadius:16, padding:24, boxShadow:'var(--shadow)', marginBottom:16 }}>
          <div className="skeleton" style={{ height:18, width:'40%', marginBottom:12 }} />
          <div className="skeleton" style={{ height:14, width:'60%' }} />
        </div>
      ))}

      {/* Empty */}
      {!loading && orders.length === 0 && (
        <div style={{ textAlign:'center', padding:'72px 20px', background:'#fff', borderRadius:16, boxShadow:'var(--shadow)' }}>
          <div style={{ fontSize:'3.5rem', marginBottom:14 }}>📭</div>
          <h3 style={{ color:'var(--text-mid)', fontSize:'1.15rem', marginBottom:8 }}>No orders yet</h3>
          <p style={{ color:'var(--text-muted)', marginBottom:24, fontSize:'0.88rem' }}>Start shopping fresh vegetables!</p>
          <Btn variant="primary" onClick={() => setPage('home')}>Start Shopping 🛒</Btn>
        </div>
      )}

      {/* Order cards */}
      {!loading && orders.map((order, idx) => {
        const sc     = getStatus(order.status);
        const isPaid = ['PAID','SHIPPED','DELIVERED','COD'].includes((order.status||'').toUpperCase());

        return (
          <div key={order.id || idx} style={{
            background:'#fff', borderRadius:16, padding:'22px',
            boxShadow:'var(--shadow)', marginBottom:16,
            borderLeft:`4px solid ${sc.dot}`,
            transition:'box-shadow 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-lg)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
          >
            {/* Top row */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:10, marginBottom:14 }}>
              <div>
                <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', marginBottom:6 }}>
                  <span style={{ fontFamily:"'Playfair Display',serif", fontWeight:900, fontSize:'1.1rem', color:'var(--green-dark)' }}>
                    Order #{order.id || idx+1}
                  </span>
                  <span style={{ background:sc.bg, color:sc.color, padding:'3px 12px', borderRadius:50, fontSize:'0.75rem', fontWeight:800 }}>
                    {sc.label}
                  </span>
                </div>
                <div style={{ color:'var(--text-muted)', fontSize:'0.8rem', display:'flex', gap:14, flexWrap:'wrap' }}>
                  {order.customerName   && <span>👤 {order.customerName}</span>}
                  {order.phoneNumber    && <span>📞 {order.phoneNumber}</span>}
                </div>
                {order.deliveryAddress && (
                  <div style={{ color:'var(--text-soft)', fontSize:'0.8rem', marginTop:3 }}>📍 {order.deliveryAddress}</div>
                )}
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.45rem', fontWeight:900, color:'var(--green-dark)' }}>
                  ₹{parseFloat(order.totalAmount||0).toFixed(2)}
                </div>
              </div>
            </div>

            {/* Payment buttons — only if not paid */}
            {!isPaid && (
              <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginTop:8 }}>
                {/* Razorpay UPI/Card button */}
                <button onClick={() => handleRazorpayPay(order)} disabled={payingId === order.id}
                  style={{
                    background: payingId === order.id ? 'var(--green-light)' : 'var(--green-main)',
                    color:'#fff', border:'none', padding:'10px 22px', borderRadius:10,
                    fontFamily:"'Nunito',sans-serif", fontWeight:800, fontSize:'0.9rem',
                    cursor: payingId===order.id ? 'not-allowed' : 'pointer', transition:'all 0.2s',
                    display:'flex', alignItems:'center', gap:8,
                  }}
                  onMouseEnter={e => { if(payingId!==order.id) e.currentTarget.style.background='var(--green-dark)'; }}
                  onMouseLeave={e => { if(payingId!==order.id) e.currentTarget.style.background='var(--green-main)'; }}
                >
                  {payingId===order.id ? <><Spinner size={14}/> Processing...</> : '💳 Pay via Razorpay (UPI/Card)'}
                </button>

                {/* COD button */}
                <button onClick={() => handleCodConfirm(order.id)} disabled={payingId === order.id}
                  style={{
                    background:'rgba(255,107,53,0.1)', color:'var(--orange)',
                    border:'1.5px solid rgba(255,107,53,0.35)', padding:'10px 20px', borderRadius:10,
                    fontFamily:"'Nunito',sans-serif", fontWeight:800, fontSize:'0.9rem',
                    cursor: payingId===order.id ? 'not-allowed' : 'pointer', transition:'all 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(255,107,53,0.2)'}
                  onMouseLeave={e => e.currentTarget.style.background='rgba(255,107,53,0.1)'}
                >
                  💵 Confirm COD
                </button>
              </div>
            )}

            {isPaid && (
              <div style={{ display:'flex', alignItems:'center', gap:8, color:'var(--green-main)', fontWeight:700, fontSize:'0.88rem' }}>
                ✅ Payment Complete — Thank you!
              </div>
            )}
          </div>
        );
      })}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
