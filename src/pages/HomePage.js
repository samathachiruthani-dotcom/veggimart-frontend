import { useState, useEffect } from 'react';
import { getProducts, addToCart } from '../api/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { veggieEmoji, Btn } from '../components/UI';

/* ── Skeleton card ── */
function SkeletonCard() {
  return (
    <div style={{ background:'#fff', borderRadius:16, overflow:'hidden', boxShadow:'var(--shadow)' }}>
      <div className="skeleton" style={{ height:148 }} />
      <div style={{ padding:'14px 16px 18px' }}>
        <div className="skeleton" style={{ height:16, marginBottom:8, borderRadius:8 }} />
        <div className="skeleton" style={{ height:13, width:'55%', marginBottom:14, borderRadius:8 }} />
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div className="skeleton" style={{ height:22, width:60, borderRadius:8 }} />
          <div className="skeleton" style={{ width:36, height:36, borderRadius:10 }} />
        </div>
      </div>
    </div>
  );
}

/* ── Product Card ── */
function ProductCard({ product, onAdd }) {
  const [hov, setHov] = useState(false);
  const outOfStock = product.stock === 0;

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: '#fff', borderRadius: 16, overflow: 'hidden',
        boxShadow: hov ? 'var(--shadow-lg)' : 'var(--shadow)',
        transform: hov && !outOfStock ? 'translateY(-5px)' : 'none',
        transition: 'all 0.25s cubic-bezier(.4,0,.2,1)',
        opacity: outOfStock ? 0.6 : 1,
        display: 'flex', flexDirection: 'column',
      }}
    >
      <div style={{
        height: 148, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, var(--green-ultra) 0%, var(--green-pale) 100%)',
        position: 'relative', fontSize: '3.6rem',
      }}>
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name}
            onError={e => { e.target.style.display='none'; }}
            style={{ width:'100%', height:'100%', objectFit:'cover' }} />
        ) : null}
        <span style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: '100%', height: '100%',
          transform: hov ? 'scale(1.12)' : 'scale(1)', transition: 'transform 0.3s',
          position: product.imageUrl ? 'absolute' : 'static', inset: 0,
        }}>
          {veggieEmoji(product.name)}
        </span>
        <span style={{
          position:'absolute', top:10, left:10,
          background:'var(--lime)', color:'var(--green-dark)',
          fontSize:'0.65rem', fontWeight:800, padding:'3px 9px', borderRadius:50,
          letterSpacing:0.4, textTransform:'uppercase',
        }}>Organic</span>
        {outOfStock && (
          <span style={{ position:'absolute', top:10, right:10, background:'var(--red)', color:'#fff', fontSize:'0.65rem', fontWeight:800, padding:'3px 9px', borderRadius:50 }}>Out of Stock</span>
        )}
        {!outOfStock && product.stock > 0 && product.stock <= 10 && (
          <span style={{ position:'absolute', top:10, right:10, background:'var(--orange)', color:'#fff', fontSize:'0.65rem', fontWeight:800, padding:'3px 9px', borderRadius:50 }}>Only {product.stock} left</span>
        )}
      </div>

      <div style={{ padding:'13px 15px 16px', flex:1, display:'flex', flexDirection:'column' }}>
        <p style={{ fontWeight:700, fontSize:'0.95rem', color:'var(--text-dark)', marginBottom:3, lineHeight:1.3 }}>{product.name}</p>
        <p style={{ color:'var(--text-muted)', fontSize:'0.76rem', marginBottom:'auto', paddingBottom:11 }}>per kg • farm fresh</p>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <span style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.25rem', fontWeight:900, color:'var(--green-dark)' }}>₹{product.price}</span>
            <span style={{ color:'var(--text-muted)', fontSize:'0.73rem', marginLeft:3 }}>/kg</span>
          </div>
          <button
            onClick={() => !outOfStock && onAdd(product)}
            disabled={outOfStock}
            style={{
              background: outOfStock ? 'var(--border)' : hov ? 'var(--green-dark)' : 'var(--green-main)',
              color: outOfStock ? 'var(--text-muted)' : '#fff',
              border: 'none', width: 36, height: 36, borderRadius: 10,
              fontSize: '1.25rem', cursor: outOfStock ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s',
              transform: hov && !outOfStock ? 'scale(1.08)' : 'scale(1)',
              boxShadow: outOfStock ? 'none' : '0 3px 12px rgba(45,122,79,0.28)',
            }}
          >+</button>
        </div>
      </div>
    </div>
  );
}

/* ── Hero ── */
function Hero({ setPage }) {
  const { user } = useAuth();
  return (
    <section style={{
      background: 'linear-gradient(145deg, var(--green-dark) 0%, var(--green-deep) 50%, var(--green-main) 100%)',
      padding: '60px 28px', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position:'absolute', top:'-70px', right:'-50px', width:380, height:380, borderRadius:'50%', background:'radial-gradient(circle, rgba(168,230,61,0.11) 0%, transparent 65%)', pointerEvents:'none' }} />
      <div style={{ position:'absolute', bottom:'-50px', left:'15%', width:300, height:300, borderRadius:'50%', background:'radial-gradient(circle, rgba(61,160,102,0.13) 0%, transparent 65%)', pointerEvents:'none' }} />
      <div style={{ position:'absolute', top:'40%', right:'5%', fontSize:140, opacity:0.04, lineHeight:1, pointerEvents:'none', userSelect:'none' }}>🥦</div>

      <div className="fade-up" style={{ maxWidth:1200, margin:'0 auto', position:'relative' }}>
        <div style={{
          display:'inline-flex', alignItems:'center', gap:6,
          background:'rgba(168,230,61,0.13)', border:'1px solid rgba(168,230,61,0.22)',
          color:'var(--lime)', padding:'5px 14px', borderRadius:50,
          fontSize:'0.78rem', fontWeight:700, letterSpacing:1, textTransform:'uppercase', marginBottom:18,
        }}>
          🚚 Free delivery on orders above ₹500
        </div>

        <h1 style={{ color:'#fff', fontSize:'clamp(2rem, 5vw, 3.5rem)', fontWeight:900, lineHeight:1.1, marginBottom:16 }}>
          Fresh <span style={{ color:'var(--lime)' }}>Vegetables</span><br />
          From Our Farm<br />
          <span style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.55em', fontWeight:700, fontFamily:"'Nunito',sans-serif" }}>
            to Your Kitchen
          </span>
        </h1>

        <p style={{ color:'rgba(255,255,255,0.6)', fontSize:'1rem', maxWidth:440, lineHeight:1.75, marginBottom:32 }}>
          Our family has been running a wholesale vegetable shop for years. Now we're bringing the same freshness directly to your doorstep — guaranteed quality, fair prices.
        </p>

        <div style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'center' }}>
          <Btn variant="lime"
            onClick={() => document.getElementById('products')?.scrollIntoView({ behavior:'smooth' })}
            style={{ padding:'13px 32px', fontSize:'0.97rem', borderRadius:12 }}>
            Shop Fresh Veggies 🛒
          </Btn>

          {/* ✅ HIDE when logged in */}
          {!user && (
            <Btn variant="ghost" onClick={() => setPage('auth')}
              style={{ padding:'13px 28px', fontSize:'0.93rem', borderRadius:12, border:'1px solid rgba(255,255,255,0.2)', color:'#fff', background:'rgba(255,255,255,0.07)' }}>
              Create Free Account
            </Btn>
          )}

          {/* ✅ Show welcome when logged in */}
          {user && (
            <div style={{
              display:'inline-flex', alignItems:'center', gap:7,
              background:'rgba(168,230,61,0.15)', border:'1px solid rgba(168,230,61,0.3)',
              color:'var(--lime)', padding:'10px 18px', borderRadius:50,
              fontSize:'0.88rem', fontWeight:700,
            }}>
              👋 Welcome back, {user.username}!
            </div>
          )}
        </div>

        <div style={{ display:'flex', gap:32, marginTop:44, flexWrap:'wrap' }}>
          {[['150+','Products'],['2 hrs','Fast Delivery'],['100%','Organic'],['Wholesale','Prices']].map(([n, l]) => (
            <div key={l}>
              <div style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.7rem', fontWeight:900, color:'var(--lime)' }}>{n}</div>
              <div style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.78rem', marginTop:1 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Features strip ── */
function Features() {
  return (
    <div style={{ background:'var(--green-deep)', padding:'22px 28px' }}>
      <div style={{ maxWidth:1200, margin:'0 auto', display:'flex', justifyContent:'space-around', flexWrap:'wrap', gap:16 }}>
        {[
          ['🚚','Free Delivery','Orders above ₹500'],
          ['🌿','100% Organic','Certified produce'],
          ['⚡','2-Hour Delivery','Express service'],
          ['💰','Wholesale Price','Best rates in town'],
          ['🔄','Easy Returns','No questions asked'],
        ].map(([ic, t, s]) => (
          <div key={t} style={{ display:'flex', alignItems:'center', gap:10, color:'#fff' }}>
            <span style={{ fontSize:'1.5rem' }}>{ic}</span>
            <div>
              <div style={{ fontWeight:700, fontSize:'0.87rem' }}>{t}</div>
              <div style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.73rem' }}>{s}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Main HomePage ── */
export default function HomePage({ setPage }) {
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [error, setError]         = useState('');
  const { addItem } = useCart();
  const { user }    = useAuth();
  const { toast }   = useToast();

  useEffect(() => {
    getProducts()
      .then(({ data }) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setError('Could not load products. Make sure your backend is running.'))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (product) => {
    addItem(product);
    toast(`${product.name} added to cart! 🥦`, 'success');
    if (user?.id) {
      try { await addToCart(user.id, product.id, 1); } catch (_) {}
    }
  };

  const filtered = products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Hero setPage={setPage} />
      <Features />

      <section id="products" style={{ maxWidth:1200, margin:'0 auto', padding:'48px 24px' }}>
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:28, flexWrap:'wrap', gap:14 }}>
          <div>
            <h2 style={{ fontSize:'1.85rem', fontWeight:900, color:'var(--green-dark)' }}>
              Today's <span style={{ color:'var(--green-main)' }}>Fresh Picks</span>
            </h2>
            <p style={{ color:'var(--text-soft)', fontSize:'0.86rem', marginTop:4 }}>
              {loading ? 'Loading...' : `${products.length} products available`}
            </p>
          </div>

          <div style={{ position:'relative' }}>
            <span style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', fontSize:'0.95rem', pointerEvents:'none' }}>🔍</span>
            <input
              placeholder="Search vegetables..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                paddingLeft:38, paddingRight:16, paddingTop:9, paddingBottom:9,
                border:'2px solid var(--border)', borderRadius:10,
                fontFamily:"'Nunito',sans-serif", fontSize:'0.9rem',
                outline:'none', background:'#fff', width:230,
                transition:'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--green-main)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
        </div>

        {error && (
          <div style={{ background:'#fff0ee', color:'var(--red)', border:'1.5px solid rgba(231,76,60,0.2)', borderRadius:12, padding:'14px 18px', marginBottom:24, fontWeight:600, fontSize:'0.9rem' }}>
            ⚠️ {error}
          </div>
        )}

        {loading ? (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:20 }}>
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:'72px 20px' }}>
            <div style={{ fontSize:'3.5rem', marginBottom:12 }}>🥦</div>
            <p style={{ fontWeight:700, color:'var(--text-mid)', fontSize:'1.05rem' }}>
              {search ? `No results for "${search}"` : 'No products available'}
            </p>
            {search && (
              <button onClick={() => setSearch('')} style={{
                marginTop:14, background:'var(--green-main)', color:'#fff', border:'none',
                padding:'9px 22px', borderRadius:9, fontFamily:"'Nunito',sans-serif", fontWeight:700, cursor:'pointer',
              }}>Clear Search</button>
            )}
          </div>
        ) : (
          <div className="fade-up" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:20 }}>
            {filtered.map(p => <ProductCard key={p.id} product={p} onAdd={handleAdd} />)}
          </div>
        )}
      </section>

      <footer style={{ background:'var(--green-dark)', padding:'32px 28px', textAlign:'center', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.3rem', color:'var(--lime)', marginBottom:6 }}>🥦 VeggieMart</div>
        <p style={{ color:'rgba(255,255,255,0.3)', fontSize:'0.82rem' }}>
          A family wholesale vegetable shop — now online. Fresh • Organic • Affordable
        </p>
      </footer>
    </div>
  );
}
