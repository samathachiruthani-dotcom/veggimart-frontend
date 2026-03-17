import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import Navbar       from './components/Navbar';
import CartDrawer   from './components/CartDrawer';
import HomePage     from './pages/HomePage';
import AuthPage     from './pages/AuthPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage   from './pages/OrdersPage';
import AdminPage    from './pages/AdminPanel';  // ✅ ADDED
import './index.css';

function AppShell() {
  const [page, setPage]         = useState('home');
  const [history, setHistory]   = useState(['home']);
  const [cartOpen, setCartOpen] = useState(false);
  const { user }  = useAuth();
  const { items } = useCart();

  const go = (p) => {
    setHistory(prev => [...prev, p]);
    setPage(p);
    setCartOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setHistory(prev => {
      if (prev.length <= 1) return prev;
      const newHistory = prev.slice(0, -1);
      const prevPage = newHistory[newHistory.length - 1];
      setPage(prevPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return newHistory;
    });
  };

  const canGoBack = history.length > 1;

  const handleCheckout = () => {
    setCartOpen(false);
    if (!user)              { go('auth');     return; }
    if (items.length === 0) return;
    go('checkout');
  };

  return (
    <>
      <Navbar page={page} setPage={go} onCartOpen={() => setCartOpen(true)} canGoBack={canGoBack} goBack={goBack} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onCheckout={handleCheckout} />

      {page === 'home'     && <HomePage     setPage={go} />}
      {page === 'auth'     && <AuthPage     setPage={go} />}
      {page === 'checkout' && <CheckoutPage setPage={go} />}
      {page === 'orders'   && <OrdersPage   setPage={go} />}
      {page === 'admin'    && <AdminPage    setPage={go} />}

      {/* ✅ Temporary Admin Button - Remove after testing */}
      {process.env.NODE_ENV === 'development' && (
        <button
          onClick={() => go('admin')}
          style={{position:'fixed', bottom:10, right:10, zIndex:9999,
                  padding:'8px 16px', background:'#14532d', color:'#fff',
                  border:'none', borderRadius:8, cursor:'pointer', fontSize:12}}>
          🔐 Admin
        </button>
      )}
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}