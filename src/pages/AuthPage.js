import { useState, useEffect } from 'react';
import { loginUser, registerUser, sendOtp, verifyOtp } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Input, Btn, ErrorBox, Spinner } from '../components/UI';

/* ─── Tab button ──────────────────────────────────────────────────────────── */
function Tab({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      flex:1, padding:'10px', borderRadius:9, border:'none', cursor:'pointer',
      fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:'0.9rem',
      transition:'all 0.2s',
      background: active ? 'var(--green-main)' : 'transparent',
      color:       active ? '#fff'              : 'var(--text-soft)',
      boxShadow:   active ? '0 2px 10px rgba(45,122,79,0.25)' : 'none',
    }}>{label}</button>
  );
}

/* ─── OTP input boxes ─────────────────────────────────────────────────────── */
function OtpBoxes({ value, onChange }) {
  const digits = (value + '      ').slice(0,6).split('');
  const refs   = Array.from({length:6}, () => null);

  const handleKey = (i, e) => {
    if (e.key === 'Backspace') {
      const next = value.slice(0,-1);
      onChange(next);
      if (i > 0) refs[i-1]?.focus();
      return;
    }
    if (!/^\d$/.test(e.key)) return;
    const next = (value + e.key).slice(0,6);
    onChange(next);
    if (i < 5 && next.length > i) refs[i+1]?.focus();
  };

  return (
    <div style={{ display:'flex', gap:10, justifyContent:'center', margin:'20px 0' }}>
      {digits.map((d,i) => (
        <input key={i}
          ref={el => refs[i] = el}
          value={d.trim()}
          onChange={() => {}}
          onKeyDown={e => handleKey(i, e)}
          maxLength={1}
          style={{
            width:46, height:54, borderRadius:12, textAlign:'center',
            fontSize:'1.5rem', fontWeight:800, fontFamily:"'Nunito',sans-serif",
            border:`2px solid ${value.length > i ? 'var(--green-main)' : 'var(--border)'}`,
            background: value.length > i ? 'var(--green-ultra)' : '#fff',
            outline:'none', transition:'all 0.2s', color:'var(--green-dark)',
          }}
        />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   LOGIN FORM
═══════════════════════════════════════════════════════════════════════════ */
function LoginForm({ setPage }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const { login } = useAuth();
  const { toast } = useToast();

  // ✅ Force clear fields on every mount (fresh page every time)
  useEffect(() => {
    setUsername('');
    setPassword('');
  }, []);

  const handleLogin = async () => {
    setError('');
    if (!username.trim()) { setError('Username is required'); return; }
    if (!password)        { setError('Password is required'); return; }
    setLoading(true);
    try {
      const { data } = await loginUser(username.trim(), password);
      if (data.status === 'SUCCESS') {
        if (!data.userId) {
          setError('Server error: userId missing. Please update your backend (see fix guide).');
          return;
        }
        login({ id: data.userId, username: data.username || username.trim(), email: data.email || '' });
        toast(`Welcome back, ${data.username || username}! 👋`);
        setPage('home');
      } else {
        setError(data.message || 'Invalid username or password');
      }
    } catch (e) {
      const msg = e.response?.data?.message || e.response?.data || 'Login failed';
      setError(typeof msg === 'string' ? msg : 'Login failed. Try again.');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <ErrorBox msg={error} />
      {/* ✅ readOnly + onFocus trick prevents browser autofill */}
      <Input label="Username" placeholder="Enter your username" value={username}
        onChange={e => setUsername(e.target.value)}
        autoComplete="new-password"
        readOnly
        onFocus={e => e.target.removeAttribute('readOnly')}
      />
      <Input label="Password" type="password" placeholder="••••••••" value={password}
        onChange={e => setPassword(e.target.value)}
        onKeyDown={e => e.key==='Enter' && handleLogin()}
        autoComplete="new-password"
        readOnly
        onFocus={e => e.target.removeAttribute('readOnly')}
      />
      <Btn variant="primary" fullWidth disabled={loading} onClick={handleLogin}
        style={{ padding:'14px', fontSize:'1rem', borderRadius:12, marginTop:4 }}>
        {loading ? <><Spinner /> Logging in...</> : 'Login →'}
      </Btn>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   REGISTER FORM  (username + email + password + OTP phone verification)
═══════════════════════════════════════════════════════════════════════════ */
function RegisterForm({ onSuccess }) {
  const [step, setStep]       = useState(1); // 1=details, 2=otp
  const [form, setForm]       = useState({ username:'', email:'', password:'', confirm:'', phone:'' });
  const [errors, setErrors]   = useState({});
  const [otp, setOtp]         = useState('');
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [apiError, setApiError] = useState('');
  const { toast } = useToast();

  const set = (k,v) => { setForm(f=>({...f,[k]:v})); setErrors(e=>({...e,[k]:''})); };

  /* validate step 1 */
  const validateStep1 = () => {
    const e = {};
    if (!form.username.trim() || form.username.length < 3) e.username = 'Min 3 characters required';
    if (!form.email.trim()    || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (form.password.length  < 6) e.password = 'Min 6 characters required';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    if (!/^\+?[0-9]{10,13}$/.test(form.phone.replace(/\s/g,''))) e.phone = 'Valid phone with country code (e.g. +91XXXXXXXXXX)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* send OTP via Twilio */
  const handleSendOtp = async () => {
    if (!validateStep1()) return;
    setApiError(''); setOtpLoading(true);
    try {
      await sendOtp(form.phone.trim());
      toast(`OTP sent to ${form.phone} 📱`);
      setStep(2);
      // start 60s resend timer
      setResendTimer(60);
      const t = setInterval(() => {
        setResendTimer(prev => {
          if (prev <= 1) { clearInterval(t); return 0; }
          return prev - 1;
        });
      }, 1000);
    } catch (e) {
      const msg = e.response?.data?.message || e.response?.data || 'Failed to send OTP';
      setApiError(typeof msg === 'string' ? msg : 'Failed to send OTP. Check phone number.');
    } finally { setOtpLoading(false); }
  };

  /* verify OTP then register */
  const handleVerifyAndRegister = async () => {
    if (otp.length < 6) { setApiError('Enter the 6-digit OTP'); return; }
    setApiError(''); setLoading(true);
    try {
      // 1. Verify OTP with Twilio via backend
      await verifyOtp(form.phone.trim(), otp);

      // 2. Register user
      await registerUser(form.username.trim(), form.password, form.email.trim());
      toast('🎉 Account created! Please login.', 'success');
      onSuccess();
    } catch (e) {
      const msg = e.response?.data?.message || e.response?.data || 'Verification failed';
      setApiError(typeof msg === 'string' ? msg : 'OTP verification failed. Try again.');
    } finally { setLoading(false); }
  };

  /* ── Step 1: Fill details ── */
  if (step === 1) return (
    <div>
      <ErrorBox msg={apiError} />
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 14px' }}>
        <Input label="Username (min 3)" placeholder="johndoe" value={form.username}
          onChange={e => set('username', e.target.value)} error={errors.username} />
        <Input label="Email Address" type="email" placeholder="you@email.com" value={form.email}
          onChange={e => set('email', e.target.value)} error={errors.email} />
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 14px' }}>
        <Input label="Password (min 6)" type="password" placeholder="••••••••" value={form.password}
          onChange={e => set('password', e.target.value)} error={errors.password} />
        <Input label="Confirm Password" type="password" placeholder="••••••••" value={form.confirm}
          onChange={e => set('confirm', e.target.value)} error={errors.confirm} />
      </div>

      {/* Phone with country code */}
      <div style={{ marginBottom:18 }}>
        <label style={{ display:'block', marginBottom:7, fontWeight:700, fontSize:'0.84rem', color:'var(--text-mid)' }}>
          📱 Phone Number <span style={{ color:'var(--text-muted)', fontWeight:500 }}>(OTP will be sent)</span>
        </label>
        <div style={{ display:'flex', gap:8 }}>
          <select
            value={form.phone.startsWith('+') ? form.phone.slice(0, form.phone.length - (form.phone.replace(/^\+\d+\s?/,'')).length) : '+91'}
            onChange={e => {
              const num = form.phone.replace(/^\+\d+\s?/, '');
              set('phone', e.target.value + ' ' + num);
            }}
            style={{
              padding:'12px 10px', border:'2px solid var(--border)', borderRadius:10,
              fontFamily:"'Nunito',sans-serif", fontSize:'0.95rem', outline:'none',
              background:'var(--green-ultra)', minWidth:90, cursor:'pointer',
            }}
          >
            <option value="+91">🇮🇳 +91</option>
            <option value="+1">🇺🇸 +1</option>
            <option value="+44">🇬🇧 +44</option>
            <option value="+61">🇦🇺 +61</option>
          </select>
          <input
            placeholder="9876543210"
            value={form.phone.replace(/^\+\d+\s?/, '')}
            onChange={e => {
              const code = form.phone.match(/^\+\d+/)?.[0] || '+91';
              set('phone', code + ' ' + e.target.value.replace(/\D/g,'').slice(0,10));
            }}
            maxLength={10}
            style={{
              flex:1, padding:'12px 15px',
              border:`2px solid ${errors.phone ? 'var(--red)' : 'var(--border)'}`,
              borderRadius:10, fontSize:'0.95rem', fontFamily:"'Nunito',sans-serif",
              outline:'none', background:'var(--green-ultra)',
            }}
            onFocus={e => e.target.style.borderColor='var(--green-main)'}
            onBlur={e => e.target.style.borderColor=errors.phone?'var(--red)':'var(--border)'}
          />
        </div>
        {errors.phone && <p style={{ color:'var(--red)', fontSize:'0.78rem', marginTop:5, fontWeight:600 }}>{errors.phone}</p>}
      </div>

      <Btn variant="primary" fullWidth disabled={otpLoading} onClick={handleSendOtp}
        style={{ padding:'14px', fontSize:'1rem', borderRadius:12, marginTop:4 }}>
        {otpLoading ? <><Spinner /> Sending OTP...</> : 'Send OTP to Verify 📱'}
      </Btn>
    </div>
  );

  /* ── Step 2: Enter OTP ── */
  return (
    <div>
      <div style={{ textAlign:'center', marginBottom:4 }}>
        <div style={{ fontSize:'2.5rem', marginBottom:8 }}>📱</div>
        <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.3rem', fontWeight:900, color:'var(--green-dark)', marginBottom:6 }}>
          Verify Your Phone
        </h3>
        <p style={{ color:'var(--text-soft)', fontSize:'0.88rem', lineHeight:1.6 }}>
          We sent a 6-digit OTP to<br />
          <strong style={{ color:'var(--green-main)' }}>{form.phone}</strong>
        </p>
      </div>

      <ErrorBox msg={apiError} />

      <OtpBoxes value={otp} onChange={setOtp} />

      <Btn variant="primary" fullWidth disabled={loading || otp.length < 6} onClick={handleVerifyAndRegister}
        style={{ padding:'14px', fontSize:'1rem', borderRadius:12 }}>
        {loading ? <><Spinner /> Verifying...</> : 'Verify & Create Account ✓'}
      </Btn>

      {/* Resend / back */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:16 }}>
        <button onClick={() => { setStep(1); setOtp(''); setApiError(''); }} style={{
          background:'none', border:'none', color:'var(--text-soft)', fontSize:'0.85rem',
          fontWeight:600, cursor:'pointer', fontFamily:"'Nunito',sans-serif",
        }}>← Change number</button>

        {resendTimer > 0 ? (
          <span style={{ color:'var(--text-muted)', fontSize:'0.84rem', fontWeight:600 }}>
            Resend in {resendTimer}s
          </span>
        ) : (
          <button onClick={handleSendOtp} disabled={otpLoading} style={{
            background:'none', border:'none', color:'var(--green-main)', fontSize:'0.85rem',
            fontWeight:700, cursor:'pointer', fontFamily:"'Nunito',sans-serif",
          }}>
            {otpLoading ? 'Sending...' : 'Resend OTP'}
          </button>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN AUTH PAGE
═══════════════════════════════════════════════════════════════════════════ */
export default function AuthPage({ setPage }) {
  const [tab, setTab] = useState('login');

  return (
    <div style={{
      minHeight:'calc(100vh - 64px)',
      background:'linear-gradient(145deg, var(--green-dark) 0%, var(--green-deep) 45%, var(--green-main) 100%)',
      display:'flex', alignItems:'center', justifyContent:'center',
      padding:'40px 20px', position:'relative', overflow:'hidden',
    }}>
      <div style={{ position:'absolute', top:'-80px', right:'-80px', width:360, height:360, borderRadius:'50%', background:'radial-gradient(circle, rgba(168,230,61,0.13) 0%, transparent 70%)', pointerEvents:'none' }} />
      <div style={{ position:'absolute', bottom:'-60px', left:'-60px', width:280, height:280, borderRadius:'50%', background:'radial-gradient(circle, rgba(61,160,102,0.17) 0%, transparent 70%)', pointerEvents:'none' }} />

      <div className="pop-in" style={{
        background:'#fff', borderRadius:24,
        padding: tab==='register' ? '32px 32px 36px' : '36px 36px 40px',
        width:'100%', maxWidth: tab==='register' ? 540 : 440,
        boxShadow:'0 32px 80px rgba(0,0,0,0.28)',
        transition:'max-width 0.3s ease',
      }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:22 }}>
          <div style={{ fontSize:'2rem', marginBottom:5 }}>🥦</div>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.7rem', fontWeight:900, color:'var(--green-dark)', lineHeight:1.15 }}>
            {tab==='login' ? 'Employee Login' : 'Create Account'}
          </h1>
          <p style={{ color:'var(--text-soft)', fontSize:'0.86rem', marginTop:4 }}>
            {tab==='login' ? 'Login to your VeggieMart account' : 'Register with phone OTP verification'}
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', background:'var(--green-ultra)', borderRadius:10, padding:3, marginBottom:24 }}>
          <Tab label="🔑 Login"    active={tab==='login'}    onClick={() => setTab('login')} />
          <Tab label="✨ Register" active={tab==='register'} onClick={() => setTab('register')} />
        </div>

        {tab === 'login'
          ? <LoginForm setPage={setPage} />
          : <RegisterForm onSuccess={() => setTab('login')} />
        }
      </div>
    </div>
  );
}