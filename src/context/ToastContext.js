import { createContext, useContext, useState, useCallback } from 'react';

const Ctx = createContext(null);

export function ToastProvider({ children }) {
  const [list, setList] = useState([]);

  const toast = useCallback((msg, type = 'success') => {
    const id = Date.now() + Math.random();
    setList(p => [...p, { id, msg, type }]);
    setTimeout(() => setList(p => p.filter(t => t.id !== id)), 3200);
  }, []);

  const bg = { success: '#1a4a2e', error: '#c0392b', info: '#1a3a5c', warn: '#b7600a' };
  const ic = { success: '✅', error: '❌', info: 'ℹ️', warn: '⚠️' };

  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <div style={{ position:'fixed', bottom:24, right:24, zIndex:9999, display:'flex', flexDirection:'column', gap:10, pointerEvents:'none' }}>
        {list.map(t => (
          <div key={t.id} style={{
            background: bg[t.type] || bg.success,
            color: '#fff', padding: '13px 20px', borderRadius: 12,
            boxShadow: '0 8px 32px rgba(0,0,0,0.22)',
            fontSize: '0.9rem', fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: 10,
            animation: 'toastIn 0.3s ease',
            minWidth: 260, maxWidth: 360,
          }}>
            {ic[t.type] || ic.success} {t.msg}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
