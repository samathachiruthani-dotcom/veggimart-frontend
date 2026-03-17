import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar({ page, setPage, onCartOpen, canGoBack, goBack }) {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 200,
      background: 'var(--green-dark)',
      borderBottom: '1px solid rgba(168,230,61,0.12)',
      boxShadow: '0 2px 20px rgba(0,0,0,0.25)',
      height: 64,
      display: 'flex', alignItems: 'center',
      padding: '0 20px',
    }}>
      <div style={{ maxWidth:1200, width:'100%', margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'space-between', gap:10 }}>

        {/* Left: back button + brand */}
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>

          {/* ✅ BACK BUTTON — shows when navigation history exists */}
          {canGoBack && (
            <button onClick={goBack} style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#fff', borderRadius: 9,
              width: 36, height: 36,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', fontSize: '1rem', fontWeight: 700,
              transition: 'all 0.2s', flexShrink: 0,
            }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.18)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
              title="Go back"
            >
              ←
            </button>
          )}

          {/* Brand */}
          <button onClick={() => setPage('home')} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 9, padding: 0,
          }}>
            <span style={{
              background: 'var(--lime)', color: 'var(--green-dark)',
              borderRadius: 8, width: 34, height: 34,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.1rem',
            }}>🥦</span>
            <span style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '1.45rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.3px',
            }}>
              Veggie<span style={{ color: 'var(--lime)' }}>Mart</span>
            </span>
          </button>
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'nowrap' }}>

          <NavLink active={page === 'home'} onClick={() => setPage('home')}>🏪 Shop</NavLink>
          {user && <NavLink active={page === 'orders'} onClick={() => setPage('orders')}>📦 My Orders</NavLink>}

          {user ? (
            <>
              <div style={{
                color: 'var(--lime)', fontWeight: 700, fontSize: '0.85rem',
                padding: '0 10px', borderLeft: '1px solid rgba(255,255,255,0.12)',
                marginLeft: 4, whiteSpace: 'nowrap',
              }}>
                👤 {user.username}
              </div>
              <button onClick={logout} style={{
                background: 'rgba(231,76,60,0.15)',
                border: '1px solid rgba(231,76,60,0.3)',
                color: '#ff6b6b', padding: '7px 14px', borderRadius: 8,
                fontFamily: "'Nunito',sans-serif", fontWeight: 700, fontSize: '0.85rem',
                cursor: 'pointer', transition: 'background 0.2s', whiteSpace: 'nowrap',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(231,76,60,0.27)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(231,76,60,0.15)'}
              >
                Logout
              </button>
            </>
          ) : (
            <button onClick={() => setPage('auth')} style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.18)',
              color: '#fff', padding: '7px 16px', borderRadius: 8,
              fontFamily: "'Nunito',sans-serif", fontWeight: 700, fontSize: '0.88rem',
              cursor: 'pointer', transition: 'background 0.2s', whiteSpace: 'nowrap',
            }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
            >
              Login / Register
            </button>
          )}

          {/* Cart button */}
          <button onClick={onCartOpen} style={{
            background: 'var(--lime)', color: 'var(--green-dark)',
            border: 'none', padding: '8px 16px', borderRadius: 10, marginLeft: 6,
            fontFamily: "'Nunito',sans-serif", fontWeight: 800, fontSize: '0.9rem',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7,
            transition: 'all 0.2s',
            boxShadow: '0 3px 12px rgba(168,230,61,0.3)',
            whiteSpace: 'nowrap',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = '#bef24d'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'var(--lime)'; e.currentTarget.style.transform = 'none'; }}
          >
            🛒 Cart
            {count > 0 && (
              <span style={{
                background: 'var(--orange)', color: '#fff',
                borderRadius: '50%', minWidth: 20, height: 20, padding: '0 4px',
                fontSize: '0.72rem', fontWeight: 900,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{count}</span>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ children, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      background: active ? 'rgba(168,230,61,0.13)' : 'none',
      border: 'none', color: active ? 'var(--lime)' : 'rgba(255,255,255,0.7)',
      padding: '7px 12px', borderRadius: 8,
      fontFamily: "'Nunito',sans-serif", fontWeight: 700, fontSize: '0.88rem',
      cursor: 'pointer', transition: 'all 0.18s', whiteSpace: 'nowrap',
    }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.color='#fff'; e.currentTarget.style.background='rgba(255,255,255,0.07)'; }}}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.color='rgba(255,255,255,0.7)'; e.currentTarget.style.background='none'; }}}
    >
      {children}
    </button>
  );
}
