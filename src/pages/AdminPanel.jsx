import { useState, useEffect } from "react";

const API_BASE_URL = "http://localhost:8080/api"; // ✅ Your Spring Boot backend

export default function AdminPanel() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState(localStorage.getItem("admin_token") || "");
  const [activePage, setActivePage] = useState("dashboard");

  useEffect(() => { if (token) setIsLoggedIn(true); }, []);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setToken(""); setIsLoggedIn(false);
  };

  if (!isLoggedIn) return <LoginPage onLogin={(t) => { setToken(t); setIsLoggedIn(true); }} />;

  return (
    <div style={styles.app}>
      <Sidebar activePage={activePage} setActivePage={setActivePage} onLogout={handleLogout} />
      <main style={styles.main}>
        {activePage === "dashboard"     && <Dashboard token={token} />}
        {activePage === "orders"        && <OrdersPage token={token} />}
        {activePage === "vegetables"    && <VegetablesPage token={token} />}
        {activePage === "notifications" && <NotificationsPage />}
      </main>
    </div>
  );
}

// ── LOGIN ──────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
 const handleLogin = async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) { localStorage.setItem("admin_token", data.token); onLogin(data.token); }
      else setError(data.message || "Wrong credentials!");
    } catch { setError("Cannot connect! Make sure Spring Boot is running on port 8080."); }
    setLoading(false);
  };

  return (
    <div style={styles.loginBg}>
      <div style={styles.loginCard}>
        <div style={styles.loginLogo}>🥦</div>
        <h1 style={styles.loginTitle}>VeggiAdmin</h1>
        <p style={styles.loginSub}>Admin Portal</p>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Email</label>
          <input style={styles.input} type="email" value={email}
            onChange={e => setEmail(e.target.value)} placeholder="admin@gmail.com" />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Password</label>
          <input style={styles.input} type="password" value={password}
            onChange={e => setPassword(e.target.value)} placeholder="••••••••"
            onKeyDown={e => e.key === "Enter" && handleLogin()} />
        </div>
        {error && <p style={styles.error}>{error}</p>}
        <button style={styles.loginBtn} onClick={handleLogin} disabled={loading}>
          {loading ? "Logging in..." : "Login →"}
        </button>
      </div>
    </div>
  );
}

// ── SIDEBAR ────────────────────────────────────────────────
function Sidebar({ activePage, setActivePage, onLogout }) {
  const navItems = [
    { id: "dashboard",     icon: "📊", label: "Dashboard" },
    { id: "orders",        icon: "📦", label: "All Orders" },
    { id: "vegetables",    icon: "🥦", label: "Vegetables & Price" },
    { id: "notifications", icon: "🔔", label: "Notifications" },
  ];
  return (
    <aside style={styles.sidebar}>
      <div style={styles.sidebarLogo}>
        <span style={{ fontSize: 28 }}>🥦</span>
        <span style={styles.sidebarTitle}>VeggiAdmin</span>
      </div>
      <nav style={styles.nav}>
        {navItems.map(item => (
          <button key={item.id}
            style={{ ...styles.navItem, ...(activePage === item.id ? styles.navItemActive : {}) }}
            onClick={() => setActivePage(item.id)}>
            <span>{item.icon}</span><span>{item.label}</span>
          </button>
        ))}
      </nav>
      <button style={styles.logoutBtn} onClick={onLogout}>🚪 Logout</button>
    </aside>
  );
}

// ── DASHBOARD ──────────────────────────────────────────────
function Dashboard({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/admin/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { if (d.success) setOrders(d.orders); else setError("Failed to load"); setLoading(false); })
      .catch(() => { setError("Cannot connect to server!"); setLoading(false); });
  }, []);

  const paid    = orders.filter(o => o.status === "PAID").length;
  const pending = orders.filter(o => o.status === "PENDING").length;
  const revenue = orders.filter(o => o.status === "PAID").reduce((s, o) => s + Number(o.totalAmount), 0);

  const cards = [
    { icon: "📦", label: "Total Orders",   value: orders.length, color: "#4ade80" },
    { icon: "✅", label: "Paid",           value: paid,          color: "#34d399" },
    { icon: "⏳", label: "Pending",        value: pending,       color: "#fbbf24" },
    { icon: "💰", label: "Total Revenue",  value: `₹${revenue}`, color: "#60a5fa" },
  ];

  return (
    <div style={styles.page}>
      <h2 style={styles.pageTitle}>📊 Dashboard</h2>
      <p style={styles.pageSub}>Welcome back, Admin!</p>
      {loading && <p style={styles.loadingMsg}>⏳ Loading...</p>}
      {error   && <p style={styles.errorMsg}>❌ {error}</p>}
      {!loading && !error && <>
        <div style={styles.cardsGrid}>
          {cards.map((c, i) => (
            <div key={i} style={{ ...styles.card, borderTop: `4px solid ${c.color}` }}>
              <span style={{ fontSize: 36 }}>{c.icon}</span>
              <div>
                <p style={styles.cardLabel}>{c.label}</p>
                <p style={{ ...styles.cardValue, color: c.color }}>{c.value}</p>
              </div>
            </div>
          ))}
        </div>
        <h3 style={{ ...styles.pageTitle, fontSize: 20, marginTop: 32 }}>📋 Recent Orders</h3>
        <OrdersTable orders={orders.slice(0, 5)} compact />
      </>}
    </div>
  );
}

// ── ORDERS PAGE ────────────────────────────────────────────
function OrdersPage({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    fetch(`${API_BASE_URL}/admin/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { if (d.success) setOrders(d.orders); else setError("Failed"); setLoading(false); })
      .catch(() => { setError("Cannot connect!"); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/update-order-status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ orderId, status: newStatus })
      });
      const data = await res.json();
      if (data.success) setOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, status: newStatus } : o));
    } catch { alert("Failed to update!"); }
  };

  // ✅ Fixed: COD filter now matches COD_PENDING status
  const filtered = filter === "All"
    ? orders
    : filter === "COD"
      ? orders.filter(o => o.status === "COD_PENDING")
      : orders.filter(o => o.status === filter);

  return (
    <div style={styles.page}>
      <h2 style={styles.pageTitle}>📦 All Orders</h2>
      <div style={styles.filterRow}>
        {["All","PENDING","PAID","SHIPPED","DELIVERED","COD"].map(f => (
          <button key={f}
            style={{ ...styles.filterBtn, ...(filter === f ? styles.filterBtnActive : {}) }}
            onClick={() => setFilter(f)}>{f}</button>
        ))}
        <button style={styles.refreshBtn} onClick={load}>🔄 Refresh</button>
      </div>
      {loading && <p style={styles.loadingMsg}>⏳ Loading orders...</p>}
      {error   && <p style={styles.errorMsg}>❌ {error}</p>}
      {!loading && !error && <OrdersTable orders={filtered} onUpdateStatus={updateStatus} />}
    </div>
  );
}

// ── ORDERS TABLE ───────────────────────────────────────────
// ✅ Fixed: COD_PENDING badge color (orange) + dropdown option added
function getBadgeStyle(status) {
  switch (status) {
    case "PAID":        return { background: "#dcfce7", color: "#166534" };
    case "PENDING":     return { background: "#fef9c3", color: "#854d0e" };
    case "DELIVERED":   return { background: "#dbeafe", color: "#1e40af" };
    case "SHIPPED":     return { background: "#ede9fe", color: "#5b21b6" };
    case "COD_PENDING": return { background: "#ffedd5", color: "#9a3412" }; // ✅ orange
    default:            return { background: "#fee2e2", color: "#991b1b" };
  }
}

function OrdersTable({ orders, compact, onUpdateStatus }) {
  if (!orders.length) return <p style={styles.emptyMsg}>No orders found!</p>;
  return (
    <div style={styles.tableWrap}>
      <table style={styles.table}>
        <thead>
          <tr style={styles.thead}>
            <th style={styles.th}>Order ID</th>
            <th style={styles.th}>Customer</th>
            <th style={styles.th}>Phone</th>
            {!compact && <th style={styles.th}>Address</th>}
            <th style={styles.th}>Amount</th>
            <th style={styles.th}>Payment</th>
            <th style={styles.th}>Status</th>
            {!compact && <th style={styles.th}>Update</th>}
          </tr>
        </thead>
        <tbody>
          {orders.map((o, i) => (
            <tr key={i} style={styles.tr}>
              <td style={styles.td}><b>{o.orderId || o.id}</b></td>
              <td style={styles.td}>{o.customerName}</td>
              <td style={styles.td}>{o.phoneNumber}</td>
              {!compact && <td style={styles.td}>{o.deliveryAddress}</td>}
              <td style={styles.td}><b>₹{o.totalAmount}</b></td>
              <td style={styles.td}>{o.paymentMethod || "N/A"}</td>
              <td style={styles.td}>
                {/* ✅ Fixed badge color for all statuses including COD_PENDING */}
                <span style={{ ...styles.badge, ...getBadgeStyle(o.status) }}>{o.status}</span>
              </td>
              {!compact && onUpdateStatus && (
                <td style={styles.td}>
                  {/* ✅ Added COD_PENDING to dropdown */}
                  <select style={styles.select} value={o.status}
                    onChange={e => onUpdateStatus(o.orderId, e.target.value)}>
                    <option>PENDING</option>
                    <option>PAID</option>
                    <option>SHIPPED</option>
                    <option>DELIVERED</option>
                    <option>COD_PENDING</option>
                  </select>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── VEGETABLES PAGE (FULLY DYNAMIC — shows only DB data) ───
function VegetablesPage({ token }) {
  const [vegetables, setVegetables] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [editing, setEditing]       = useState(null);
  const [newPrice, setNewPrice]     = useState("");
  const [saved, setSaved]           = useState(null);
  const [savingId, setSavingId]     = useState(null);
  const [error, setError]           = useState("");
  const [toast, setToast]           = useState("");

  const loadVegetables = () => {
    setLoading(true); setError("");
    fetch(`${API_BASE_URL}/admin/vegetables`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(d => {
        if (d.success) setVegetables(d.vegetables);
        else setError(d.message || "Failed to load vegetables.");
        setLoading(false);
      })
      .catch(() => { setError("Cannot connect to Spring Boot!"); setLoading(false); });
  };

  useEffect(() => { loadVegetables(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2500); };

  const savePrice = async (id) => {
    if (!newPrice || isNaN(newPrice)) return;
    const veg = vegetables.find(v => v.id === id);
    setSavingId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/update-vegetable/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ pricePerKg: Number(newPrice), available: veg.available })
      });
      const data = await res.json();
      if (data.success) {
        setVegetables(prev => prev.map(v => v.id === id ? { ...v, pricePerKg: Number(newPrice) } : v));
        setEditing(null);
        setSaved(id); setTimeout(() => setSaved(null), 2000);
        showToast(`✅ Price updated for ${veg.name}!`);
      } else { showToast("❌ Failed: " + (data.message || "Server error")); }
    } catch { showToast("❌ Cannot connect to server!"); }
    setSavingId(null);
  };

  const toggleAvailable = async (id) => {
    const veg = vegetables.find(v => v.id === id);
    const newVal = !veg.available;
    setVegetables(prev => prev.map(v => v.id === id ? { ...v, available: newVal } : v));
    try {
      const res = await fetch(`${API_BASE_URL}/admin/update-vegetable/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ pricePerKg: veg.pricePerKg, available: newVal })
      });
      const data = await res.json();
      if (!data.success) {
        setVegetables(prev => prev.map(v => v.id === id ? { ...v, available: veg.available } : v));
        showToast("❌ Failed to update availability.");
      } else {
        showToast(`${newVal ? "✅" : "⛔"} ${veg.name} marked ${newVal ? "Available" : "Unavailable"}`);
      }
    } catch {
      setVegetables(prev => prev.map(v => v.id === id ? { ...v, available: veg.available } : v));
      showToast("❌ Cannot connect to server!");
    }
  };

  return (
    <div style={styles.page}>
      {toast && <div style={styles.toast}>{toast}</div>}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
        <h2 style={styles.pageTitle}>🥦 Vegetables & Prices</h2>
        <button style={styles.refreshBtn} onClick={loadVegetables}>🔄 Refresh</button>
      </div>
      <p style={styles.pageSub}>
        Showing <b>{vegetables.length}</b> vegetable{vegetables.length !== 1 ? "s" : ""} from your database.
      </p>
      {loading && <p style={styles.loadingMsg}>⏳ Loading vegetables...</p>}
      {error   && <p style={styles.errorMsg}>❌ {error}</p>}
      {!loading && !error && vegetables.length === 0 && (
        <div style={styles.emptyBox}>
          <p style={{ fontSize: 48, margin: 0 }}>🥦</p>
          <p style={{ fontSize: 18, fontWeight: 700, color: "#14532d", margin: "12px 0 4px" }}>No vegetables in database!</p>
          <pre style={styles.sqlBox}>{`INSERT INTO vegetables (name, price_per_kg, unit, available, emoji) VALUES
('Tomato', 40.0, 'kg', true, '🍅'),
('Potato', 30.0, 'kg', true, '🥔'),
('Onion',  50.0, 'kg', true, '🧅'),
('Carrot', 60.0, 'kg', true, '🥕');`}</pre>
        </div>
      )}
      {!loading && !error && vegetables.length > 0 && (
        <div style={styles.vegGrid}>
          {vegetables.map(veg => (
            <div key={veg.id} style={{ ...styles.vegCard, opacity: veg.available ? 1 : 0.55, border: veg.available ? "1.5px solid #d1fae5" : "1.5px solid #fecaca" }}>
              <div style={styles.vegHeader}>
                <span style={{ fontSize: 42 }}>{veg.emoji || "🥗"}</span>
                <div>
                  <p style={styles.vegName}>{veg.name}</p>
                  <p style={styles.vegUnit}>per {veg.unit || "kg"}</p>
                </div>
                {saved === veg.id && <span style={{ marginLeft: "auto", fontSize: 13, color: "#16a34a", fontWeight: 700 }}>✅ Saved!</span>}
              </div>
              {editing === veg.id ? (
                <div style={styles.editRow}>
                  <span style={styles.rupee}>₹</span>
                  <input style={styles.priceInput} type="number" value={newPrice}
                    onChange={e => setNewPrice(e.target.value)} autoFocus
                    onKeyDown={e => { if (e.key === "Enter") savePrice(veg.id); if (e.key === "Escape") setEditing(null); }} />
                  <button style={styles.saveBtn} onClick={() => savePrice(veg.id)} disabled={savingId === veg.id}>
                    {savingId === veg.id ? "..." : "Save"}
                  </button>
                  <button style={styles.cancelBtn} onClick={() => setEditing(null)}>✕</button>
                </div>
              ) : (
                <div style={styles.priceRow}>
                  <span style={styles.price}>₹{veg.pricePerKg}/{veg.unit || "kg"}</span>
                  <button style={styles.editBtn} onClick={() => { setEditing(veg.id); setNewPrice(veg.pricePerKg); }}>✏️ Edit Price</button>
                </div>
              )}
              <div style={styles.toggleRow}>
                <span style={{ fontSize: 13, color: "#6b7280" }}>{veg.available ? "🟢 Available" : "🔴 Unavailable"}</span>
                <div style={{ ...styles.toggle, background: veg.available ? "#22c55e" : "#d1d5db" }} onClick={() => toggleAvailable(veg.id)}>
                  <div style={{ ...styles.toggleThumb, transform: veg.available ? "translateX(20px)" : "translateX(0)" }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── NOTIFICATIONS PAGE ─────────────────────────────────────
function NotificationsPage() {
  return (
    <div style={styles.page}>
      <h2 style={styles.pageTitle}>🔔 Notification Settings</h2>
      <p style={styles.pageSub}>Automatic notifications are configured in your Spring Boot backend.</p>

      <div style={styles.notifCard}>
        <h3 style={styles.notifTitle}>✅ Order Notification Flow</h3>
        <div style={styles.flowBox}>
          <div style={styles.flowStep}>📱 Customer places an order</div>
          <div style={styles.flowArrow}>↓</div>
          <div style={styles.flowStep}>⚙️ Spring Boot saves order to MySQL</div>
          <div style={styles.flowArrow}>↓</div>
          <div style={styles.flowStep}>📧 Email notification sent to Admin</div>
          <div style={styles.flowArrow}>↓</div>
          <div style={styles.flowStep}>📱 WhatsApp notification sent to Admin</div>
        </div>
      </div>
    </div>
  );
}

// ── STYLES ─────────────────────────────────────────────────
const styles = {
  app:{display:"flex",minHeight:"100vh",background:"#f0fdf4",fontFamily:"'Segoe UI',sans-serif"},
  main:{flex:1,overflowY:"auto"},
  page:{padding:"32px 40px",maxWidth:1100,position:"relative"},
  pageTitle:{fontSize:26,fontWeight:700,color:"#14532d",marginBottom:4},
  pageSub:{color:"#6b7280",marginBottom:24,fontSize:14},
  loadingMsg:{color:"#6b7280",fontSize:16,padding:20},
  errorMsg:{color:"#dc2626",fontSize:16,padding:20,background:"#fee2e2",borderRadius:10},
  emptyMsg:{color:"#6b7280",padding:20,textAlign:"center"},
  loginBg:{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(135deg,#14532d,#15803d)"},
  loginCard:{background:"#fff",borderRadius:20,padding:"48px 40px",width:380,boxShadow:"0 20px 60px rgba(0,0,0,0.2)"},
  loginLogo:{fontSize:48,textAlign:"center",marginBottom:8},
  loginTitle:{fontSize:28,fontWeight:800,color:"#14532d",textAlign:"center",margin:0},
  loginSub:{color:"#6b7280",textAlign:"center",marginBottom:28,fontSize:14},
  inputGroup:{marginBottom:16},
  label:{display:"block",fontSize:13,fontWeight:600,color:"#374151",marginBottom:6},
  input:{width:"100%",padding:"10px 14px",borderRadius:10,border:"1.5px solid #d1fae5",outline:"none",fontSize:14,boxSizing:"border-box",background:"#f0fdf4"},
  error:{color:"#dc2626",fontSize:13,textAlign:"center",marginBottom:8},
  loginBtn:{width:"100%",padding:"12px",background:"#16a34a",color:"#fff",border:"none",borderRadius:12,fontSize:16,fontWeight:700,cursor:"pointer",marginTop:8},
  sidebar:{width:240,background:"#14532d",display:"flex",flexDirection:"column",padding:"24px 16px",gap:4},
  sidebarLogo:{display:"flex",alignItems:"center",gap:10,padding:"0 8px 24px",borderBottom:"1px solid #166534"},
  sidebarTitle:{color:"#fff",fontWeight:800,fontSize:18},
  nav:{flex:1,display:"flex",flexDirection:"column",gap:4,marginTop:16},
  navItem:{display:"flex",alignItems:"center",gap:10,padding:"12px 16px",borderRadius:10,border:"none",background:"transparent",color:"#bbf7d0",cursor:"pointer",fontSize:14,fontWeight:500,textAlign:"left"},
  navItemActive:{background:"#166534",color:"#fff",fontWeight:700},
  logoutBtn:{padding:"12px 16px",borderRadius:10,border:"none",background:"#dc2626",color:"#fff",cursor:"pointer",fontWeight:600,fontSize:14},
  cardsGrid:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:20,marginBottom:32},
  card:{background:"#fff",borderRadius:16,padding:"24px 20px",display:"flex",alignItems:"center",gap:16,boxShadow:"0 2px 12px rgba(0,0,0,0.06)"},
  cardLabel:{fontSize:13,color:"#6b7280",margin:0},
  cardValue:{fontSize:28,fontWeight:800,margin:0},
  tableWrap:{overflowX:"auto",borderRadius:12,boxShadow:"0 2px 12px rgba(0,0,0,0.06)"},
  table:{width:"100%",borderCollapse:"collapse",background:"#fff"},
  thead:{background:"#f0fdf4"},
  th:{padding:"14px 16px",textAlign:"left",fontSize:13,fontWeight:700,color:"#14532d",borderBottom:"2px solid #d1fae5"},
  tr:{borderBottom:"1px solid #f0fdf4"},
  td:{padding:"14px 16px",fontSize:14,color:"#374151"},
  badge:{padding:"4px 10px",borderRadius:20,fontSize:12,fontWeight:600},
  select:{padding:"6px 10px",borderRadius:8,border:"1px solid #d1fae5",background:"#f0fdf4",fontSize:13,cursor:"pointer"},
  filterRow:{display:"flex",gap:10,marginBottom:20,flexWrap:"wrap"},
  filterBtn:{padding:"8px 20px",borderRadius:20,border:"1.5px solid #d1fae5",background:"#fff",cursor:"pointer",fontSize:13,fontWeight:500},
  filterBtnActive:{background:"#16a34a",color:"#fff",border:"1.5px solid #16a34a"},
  refreshBtn:{padding:"8px 20px",borderRadius:20,border:"1.5px solid #60a5fa",background:"#eff6ff",cursor:"pointer",fontSize:13},
  vegGrid:{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:20},
  vegCard:{background:"#fff",borderRadius:16,padding:20,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",transition:"opacity 0.3s"},
  vegHeader:{display:"flex",alignItems:"center",gap:12,marginBottom:16},
  vegName:{fontSize:18,fontWeight:700,color:"#14532d",margin:0},
  vegUnit:{fontSize:12,color:"#6b7280",margin:0},
  priceRow:{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12},
  price:{fontSize:22,fontWeight:800,color:"#16a34a"},
  editBtn:{padding:"6px 14px",borderRadius:8,border:"none",background:"#f0fdf4",cursor:"pointer",fontSize:13,fontWeight:600},
  editRow:{display:"flex",alignItems:"center",gap:6,marginBottom:12},
  rupee:{fontSize:18,fontWeight:700,color:"#16a34a"},
  priceInput:{width:90,padding:"6px 10px",borderRadius:8,border:"1.5px solid #16a34a",fontSize:16,fontWeight:700,outline:"none"},
  saveBtn:{padding:"6px 14px",borderRadius:8,border:"none",background:"#16a34a",color:"#fff",cursor:"pointer",fontWeight:600,fontSize:13},
  cancelBtn:{padding:"6px 10px",borderRadius:8,border:"none",background:"#fee2e2",color:"#dc2626",cursor:"pointer",fontWeight:700},
  toggleRow:{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:10,paddingTop:10,borderTop:"1px solid #f0fdf4"},
  toggle:{width:44,height:24,borderRadius:12,cursor:"pointer",position:"relative",transition:"background 0.3s"},
  toggleThumb:{position:"absolute",top:3,left:3,width:18,height:18,borderRadius:"50%",background:"#fff",transition:"transform 0.3s",boxShadow:"0 1px 4px rgba(0,0,0,0.2)"},
  toast:{position:"fixed",bottom:32,right:32,background:"#14532d",color:"#fff",padding:"14px 24px",borderRadius:12,fontWeight:600,fontSize:14,boxShadow:"0 8px 32px rgba(0,0,0,0.2)",zIndex:999},
  emptyBox:{background:"#fff",borderRadius:16,padding:40,textAlign:"center",maxWidth:600},
  sqlBox:{background:"#f0fdf4",borderRadius:10,padding:16,fontSize:12,textAlign:"left",overflowX:"auto",marginTop:16,color:"#14532d",lineHeight:1.7},
  notifCard:{background:"#fff",borderRadius:16,padding:28,marginBottom:20,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",maxWidth:700},
  notifTitle:{fontSize:18,fontWeight:700,color:"#14532d",marginBottom:6},
  code:{background:"#f0fdf4",borderRadius:10,padding:16,fontSize:12,overflowX:"auto",color:"#14532d",lineHeight:1.6},
  flowBox:{display:"flex",flexDirection:"column",gap:4,padding:"16px 0"},
  flowStep:{background:"#f0fdf4",padding:"12px 16px",borderRadius:10,fontSize:14,color:"#14532d"},
  flowArrow:{textAlign:"center",fontSize:18,color:"#16a34a"},
};
