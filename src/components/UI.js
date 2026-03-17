import { useState } from 'react';

/* ── Spinner ── */
export function Spinner({ size = 18, color = '#fff' }) {
  return (
    <span style={{
      display: 'inline-block',
      width: size, height: size,
      border: `2px solid rgba(255,255,255,0.3)`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
      flexShrink: 0,
    }} />
  );
}

/* ── Button ── */
export function Btn({ children, onClick, disabled, variant = 'primary', fullWidth, style: extra = {}, type = 'button' }) {
  const [hov, setHov] = useState(false);

  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    padding: '13px 28px', borderRadius: 12, border: 'none',
    fontFamily: "'Nunito', sans-serif", fontWeight: 800, fontSize: '0.97rem',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s',
    width: fullWidth ? '100%' : 'auto',
    opacity: disabled ? 0.65 : 1,
    transform: hov && !disabled ? 'translateY(-1px)' : 'none',
    ...extra,
  };

  const variants = {
    primary: {
      background: hov && !disabled ? 'var(--green-deep)' : 'var(--green-main)',
      color: '#fff',
      boxShadow: hov && !disabled ? '0 6px 24px rgba(45,122,79,0.35)' : '0 3px 14px rgba(45,122,79,0.25)',
    },
    secondary: {
      background: hov && !disabled ? 'var(--green-pale)' : 'var(--green-ultra)',
      color: 'var(--green-main)',
      border: '1.5px solid var(--green-pale)',
    },
    danger: {
      background: hov && !disabled ? '#c0392b' : 'var(--red)',
      color: '#fff',
    },
    ghost: {
      background: hov && !disabled ? 'var(--green-ultra)' : 'transparent',
      color: 'var(--green-main)',
      border: '1.5px solid var(--green-pale)',
    },
    lime: {
      background: hov && !disabled ? '#bef24d' : 'var(--lime)',
      color: 'var(--green-dark)',
      boxShadow: '0 4px 18px rgba(168,230,61,0.3)',
      fontWeight: 900,
    },
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      style={{ ...base, ...variants[variant] }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      {children}
    </button>
  );
}

/* ── Input ── */
export function Input({ label, error, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 18 }}>
      {label && (
        <label style={{
          display: 'block', marginBottom: 7,
          fontWeight: 700, fontSize: '0.84rem', color: 'var(--text-mid)',
        }}>
          {label}
        </label>
      )}
      <input
        style={{
          width: '100%', padding: '12px 15px',
          border: `2px solid ${error ? 'var(--red)' : focused ? 'var(--green-main)' : 'var(--border)'}`,
          borderRadius: 10, fontSize: '0.95rem',
          fontFamily: "'Nunito', sans-serif",
          outline: 'none', background: focused ? '#fff' : 'var(--green-ultra)',
          color: 'var(--text-dark)',
          transition: 'all 0.2s',
          boxShadow: focused ? '0 0 0 3px rgba(45,122,79,0.1)' : 'none',
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
      {error && <p style={{ color: 'var(--red)', fontSize: '0.78rem', marginTop: 5, fontWeight: 600 }}>{error}</p>}
    </div>
  );
}

/* ── Card ── */
export function Card({ children, style: extra = {}, hover = false }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => hover && setHov(true)}
      onMouseLeave={() => hover && setHov(false)}
      style={{
        background: '#fff', borderRadius: 'var(--r)',
        boxShadow: hov ? 'var(--shadow-lg)' : 'var(--shadow)',
        transform: hov ? 'translateY(-4px)' : 'none',
        transition: 'all 0.25s cubic-bezier(.4,0,.2,1)',
        ...extra,
      }}
    >
      {children}
    </div>
  );
}

/* ── ErrorBox ── */
export function ErrorBox({ msg }) {
  if (!msg) return null;
  return (
    <div style={{
      background: '#fff0ee', color: 'var(--red)',
      border: '1.5px solid rgba(231,76,60,0.25)',
      borderRadius: 10, padding: '11px 15px',
      fontSize: '0.86rem', fontWeight: 600,
      display: 'flex', alignItems: 'center', gap: 8,
      marginBottom: 18,
    }}>
      ⚠️ {msg}
    </div>
  );
}

/* ── veggie emoji helper ── */
export function veggieEmoji(name = '') {
  const n = name.toLowerCase();
  if (n.includes('tomato'))                        return '🍅';
  if (n.includes('carrot'))                        return '🥕';
  if (n.includes('broccoli'))                      return '🥦';
  if (n.includes('spinach') || n.includes('palak')) return '🥬';
  if (n.includes('sweet potato') || (n.includes('sweet') && n.includes('potato'))) return '🍠';
  if (n.includes('potato'))                        return '🥔';
  if (n.includes('onion'))                         return '🧅';
  if (n.includes('garlic'))                        return '🧄';
  if (n.includes('corn'))                          return '🌽';
  if (n.includes('chilli') || n.includes('chili') || n.includes('pepper')) return '🌶️';
  if (n.includes('cucumber'))                      return '🥒';
  if (n.includes('brinjal') || n.includes('eggplant')) return '🍆';
  if (n.includes('mushroom'))                      return '🍄';
  if (n.includes('cabbage'))                       return '🥬';
  if (n.includes('pumpkin') || n.includes('gourd')) return '🎃';
  if (n.includes('pea'))                           return '🫛';
  if (n.includes('bean'))                          return '🫘';
  if (n.includes('radish'))                        return '🌱';
  if (n.includes('ginger'))                        return '🫚';
  if (n.includes('lemon'))                         return '🍋';
  if (n.includes('cauliflower'))                   return '🥦';
  if (n.includes('lady') || n.includes('okra') || n.includes('bhindi')) return '🌿';
  return '🥗';
}
