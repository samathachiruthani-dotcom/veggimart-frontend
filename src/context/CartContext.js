import { createContext, useContext, useState } from 'react';

const Ctx = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  // item shape: { id, name, price, stock, qty }
  const addItem = (product) => {
    setItems(prev => {
      const ex = prev.find(i => i.id === product.id);
      if (ex) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { id: product.id, name: product.name, price: product.price, stock: product.stock, qty: 1 }];
    });
  };

  const increment = (id) => setItems(prev => prev.map(i => i.id === id ? { ...i, qty: i.qty + 1 } : i));
  const decrement = (id) => setItems(prev => {
    const item = prev.find(i => i.id === id);
    if (!item) return prev;
    if (item.qty <= 1) return prev.filter(i => i.id !== id);
    return prev.map(i => i.id === id ? { ...i, qty: i.qty - 1 } : i);
  });
  const remove    = (id) => setItems(prev => prev.filter(i => i.id !== id));
  const clear     = ()   => setItems([]);

  const subtotal     = items.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryFee  = subtotal > 0 && subtotal < 500 ? 40 : 0;
  const total        = subtotal + deliveryFee;
  const count        = items.reduce((s, i) => s + i.qty, 0);

  return (
    <Ctx.Provider value={{ items, addItem, increment, decrement, remove, clear, subtotal, deliveryFee, total, count }}>
      {children}
    </Ctx.Provider>
  );
}

export const useCart = () => useContext(Ctx);
