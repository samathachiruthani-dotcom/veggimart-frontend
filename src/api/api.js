import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const loginUser    = (username, password)        => api.post('/auth/login',    { username, password });
export const registerUser = (username, password, email) => api.post('/auth/register', { username, password, email });

// ─── OTP (Twilio) ─────────────────────────────────────────────────────────────
// Backend endpoints you need to create (see backend code below)
export const sendOtp   = (phone)       => api.post('/auth/send-otp',   { phone });
export const verifyOtp = (phone, code) => api.post('/auth/verify-otp', { phone, code });

// ─── Products ─────────────────────────────────────────────────────────────────
export const getProducts  = ()     => api.get('/products');
export const seedProducts = ()     => api.post('/products/seed');

// ─── Cart ─────────────────────────────────────────────────────────────────────
export const addToCart   = (userId, productId, quantity) => api.post('/cart/add', { userId, productId, quantity });
export const getUserCart = (userId)                       => api.get(`/cart/user/${userId}`);

// ─── Orders ───────────────────────────────────────────────────────────────────
// ✅ FIXED: was /cart/user/, now correctly /orders/user/
export const checkoutOrder  = (userId, customerName, phoneNumber, deliveryAddress) =>
  api.post('/orders/checkout', { userId, customerName, phoneNumber, deliveryAddress });
export const getUserOrders  = (userId) => api.get(`/orders/user/${userId}`);

// ─── Payments ─────────────────────────────────────────────────────────────────
export const payForOrder          = (orderId, paymentMethod, transactionId) =>
  api.put(`/payments/pay/${orderId}`, { paymentMethod, transactionId });

// ─── Razorpay ─────────────────────────────────────────────────────────────────
// Backend endpoints you need to create (see backend code below)
export const createRazorpayOrder  = (amount, orderId) =>
  api.post('/payments/razorpay/create', { amount, orderId });
export const verifyRazorpayPayment = (data) =>
  api.post('/payments/razorpay/verify', data);

export default api;
