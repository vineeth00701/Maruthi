/**
 * Maruthi E-Commerce Backend
 * Full-featured Node.js HTTP server (no external dependencies)
 * Handles: Products, Cart, Wishlist, User Auth, Orders, Newsletter
 */

'use strict';

const http = require('http');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');
require('dotenv').config();

// ─────────────────────────────────────────────────────────────────────────────
// Paths
// ─────────────────────────────────────────────────────────────────────────────
const BASE_DIR = __dirname;
const DATA_DIR = path.join(BASE_DIR, 'data');
const FILES = {
  products:      path.join(DATA_DIR, 'products.json'),
  users:         path.join(DATA_DIR, 'users.json'),
  carts:         path.join(DATA_DIR, 'carts.json'),
  wishlists:     path.join(DATA_DIR, 'wishlists.json'),
  orders:        path.join(DATA_DIR, 'orders.json'),
  subscriptions: path.join(DATA_DIR, 'subscriptions.json'),
};

// ─────────────────────────────────────────────────────────────────────────────
// MIME types
// ─────────────────────────────────────────────────────────────────────────────
const MIME = {
  '.html': 'text/html',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.json': 'application/json',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico':  'image/x-icon',
  '.webp': 'image/webp',
};

// ─────────────────────────────────────────────────────────────────────────────
// Seed product catalogue
// ─────────────────────────────────────────────────────────────────────────────
const SEED_PRODUCTS = [
  { id: 'p1',  name: 'Animi Dolor Pariatur',    category: 'decoration', price: 10.00, originalPrice: 19.00, badge: 'Sale', discount: '-10%', image: './assets/images/product-1.jpg',  stock: 15, rating: 4.5, reviews: 24 },
  { id: 'p2',  name: 'Art Deco Home',           category: 'accessory',  price: 30.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-2.jpg',  stock: 0,  rating: 4.2, reviews: 18 },
  { id: 'p3',  name: 'Artificial Potted Plant', category: 'decoration', price: 40.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-3.jpg',  stock: 8,  rating: 4.7, reviews: 31 },
  { id: 'p4',  name: 'Dark Green Jug',          category: 'accessory',  price: 17.10, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-4.jpg',  stock: 22, rating: 4.0, reviews: 12 },
  { id: 'p5',  name: 'Drinking Glasses',        category: 'accessory',  price: 21.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-5.jpg',  stock: 30, rating: 4.3, reviews: 9  },
  { id: 'p6',  name: 'Helen Chair',             category: 'furniture',  price: 69.50, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-6.jpg',  stock: 5,  rating: 4.8, reviews: 42 },
  { id: 'p7',  name: 'High Quality Glass Bottle',category:'accessory', price: 30.10, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-7.jpg',  stock: 14, rating: 4.1, reviews: 7  },
  { id: 'p8',  name: 'Living Room Lights',      category: 'accessory',  price: 45.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-8.jpg',  stock: 11, rating: 4.4, reviews: 15 },
  { id: 'p9',  name: 'Nancy Chair',             category: 'furniture',  price: 90.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-9.jpg',  stock: 3,  rating: 4.6, reviews: 28 },
  { id: 'p10', name: 'Simple Chair',            category: 'furniture',  price: 40.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-10.jpg', stock: 7,  rating: 4.2, reviews: 11 },
  { id: 'p11', name: 'Smooth Disk',             category: 'decoration', price: 46.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-11.jpg', stock: 20, rating: 3.9, reviews: 6  },
  { id: 'p12', name: 'Table Black',             category: 'furniture',  price: 67.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-12.jpg', stock: 6,  rating: 4.5, reviews: 33 },
  { id: 'p13', name: 'Table Wood Pine',         category: 'furniture',  price: 50.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-13.jpg', stock: 9,  rating: 4.3, reviews: 19 },
  { id: 'p14', name: 'Teapot with Black Tea',   category: 'accessory',  price: 25.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-14.jpg', stock: 18, rating: 4.0, reviews: 8  },
  { id: 'p15', name: 'Unique Decoration',       category: 'decoration', price: 15.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-15.jpg', stock: 25, rating: 4.1, reviews: 13 },
  { id: 'p16', name: 'Vase Of Flowers',         category: 'decoration', price: 77.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-16.jpg', stock: 4,  rating: 4.7, reviews: 22 },
  { id: 'p17', name: 'Wood Eggs',               category: 'decoration', price: 19.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-17.jpg', stock: 50, rating: 4.2, reviews: 17 },
  { id: 'p18', name: 'Wooden Box',              category: 'decoration', price: 27.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-18.jpg', stock: 16, rating: 4.4, reviews: 20 },
  { id: 'p19', name: 'Wooden Cups',             category: 'accessory',  price: 29.00, originalPrice: null,  badge: null,  discount: null,   image: './assets/images/product-19.jpg', stock: 12, rating: 4.3, reviews: 14 },
];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
const uid = () => crypto.randomBytes(16).toString('hex');

const hash = (str) => crypto.createHash('sha256').update(str + 'maruthi_salt_2024').digest('hex');

const isValidEmail = (e) => typeof e === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

const readJSON = async (filePath, fallback = []) => {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const writeJSON = async (filePath, data) => {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
};

const sendJson = (res, status, body) => {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(JSON.stringify(body));
};

const parseBody = async (req) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  try { return JSON.parse(body); } catch { return {}; }
};

const getContentType = (fp) => MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream';

// Validate session token → returns user or null
const getSessionUser = async (req) => {
  const auth = req.headers['authorization'] || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  const users = await readJSON(FILES.users);
  return users.find(u => u.sessionToken === token) || null;
};

// ─────────────────────────────────────────────────────────────────────────────
// Bootstrap data directory & seed files
// ─────────────────────────────────────────────────────────────────────────────
const bootstrap = async () => {
  await fs.mkdir(DATA_DIR, { recursive: true });
  // Seed products if missing
  try { await fs.access(FILES.products); } catch {
    await writeJSON(FILES.products, SEED_PRODUCTS);
  }
  // Init empty JSON files
  for (const key of ['users', 'carts', 'wishlists', 'orders', 'subscriptions']) {
    try { await fs.access(FILES[key]); } catch {
      await writeJSON(FILES[key], []);
    }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Static file server
// ─────────────────────────────────────────────────────────────────────────────
const serveStatic = async (req, res, pathname) => {
  let safePath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.join(BASE_DIR, safePath);
  if (!filePath.startsWith(BASE_DIR)) return sendJson(res, 403, { error: 'Forbidden' });
  try {
    const data = await fs.readFile(filePath);
    res.writeHead(200, { 'Content-Type': getContentType(filePath) });
    res.end(data);
  } catch {
    sendJson(res, 404, { error: 'Not found' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// ROUTE HANDLERS
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/products?category=furniture&search=chair
const getProducts = async (req, res, url) => {
  const products = await readJSON(FILES.products);
  const category = url.searchParams.get('category') || 'all';
  const search = (url.searchParams.get('search') || '').toLowerCase();
  let result = products;
  if (category && category !== 'all') result = result.filter(p => p.category === category);
  if (search) result = result.filter(p => p.name.toLowerCase().includes(search) || p.category.toLowerCase().includes(search));
  sendJson(res, 200, { products: result, total: result.length });
};

// GET /api/products/:id
const getProduct = async (req, res, id) => {
  const products = await readJSON(FILES.products);
  const product = products.find(p => p.id === id);
  if (!product) return sendJson(res, 404, { error: 'Product not found' });
  sendJson(res, 200, { product });
};

// POST /api/auth/register
const register = async (req, res) => {
  const body = await parseBody(req);
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!name) return sendJson(res, 400, { error: 'Name is required.' });
  if (!isValidEmail(email)) return sendJson(res, 400, { error: 'Valid email is required.' });
  if (password.length < 6) return sendJson(res, 400, { error: 'Password must be at least 6 characters.' });

  const users = await readJSON(FILES.users);
  if (users.find(u => u.email === email)) return sendJson(res, 409, { error: 'Email already registered.' });

  const sessionToken = uid();
  const user = { id: uid(), name, email, passwordHash: hash(password), sessionToken, createdAt: new Date().toISOString() };
  users.push(user);
  await writeJSON(FILES.users, users);

  sendJson(res, 201, { message: 'Account created!', token: sessionToken, user: { id: user.id, name, email } });
};

// POST /api/auth/login
const login = async (req, res) => {
  const body = await parseBody(req);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  const users = await readJSON(FILES.users);
  const user = users.find(u => u.email === email);
  if (!user || user.passwordHash !== hash(password)) {
    return sendJson(res, 401, { error: 'Invalid email or password.' });
  }

  // Rotate session token
  user.sessionToken = uid();
  await writeJSON(FILES.users, users);

  sendJson(res, 200, { message: 'Login successful!', token: user.sessionToken, user: { id: user.id, name: user.name, email: user.email } });
};

// GET /api/auth/me
const getMe = async (req, res) => {
  const user = await getSessionUser(req);
  if (!user) return sendJson(res, 401, { error: 'Not authenticated.' });
  sendJson(res, 200, { user: { id: user.id, name: user.name, email: user.email } });
};

// POST /api/auth/logout
const logout = async (req, res) => {
  const user = await getSessionUser(req);
  if (user) {
    const users = await readJSON(FILES.users);
    const u = users.find(x => x.id === user.id);
    if (u) { u.sessionToken = null; await writeJSON(FILES.users, users); }
  }
  sendJson(res, 200, { message: 'Logged out.' });
};

// GET /api/cart  (uses session token OR guest token in header x-guest-token)
const getGuestToken = (req) => req.headers['x-guest-token'] || null;

const getCartKey = async (req) => {
  const user = await getSessionUser(req);
  if (user) return `user:${user.id}`;
  const g = getGuestToken(req);
  return g ? `guest:${g}` : null;
};

const getCart = async (req, res) => {
  const key = await getCartKey(req);
  if (!key) return sendJson(res, 200, { cart: [], total: 0 });
  const carts = await readJSON(FILES.carts);
  const entry = carts.find(c => c.key === key);
  const cart = entry ? entry.items : [];
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  sendJson(res, 200, { cart, total: +total.toFixed(2) });
};

// POST /api/cart/add  { productId, quantity }
const addToCart = async (req, res) => {
  const key = await getCartKey(req);
  if (!key) return sendJson(res, 400, { error: 'Guest token required (x-guest-token header).' });

  const body = await parseBody(req);
  const productId = String(body.productId || '');
  const qty = Math.max(1, parseInt(body.quantity) || 1);

  const products = await readJSON(FILES.products);
  const product = products.find(p => p.id === productId);
  if (!product) return sendJson(res, 404, { error: 'Product not found.' });
  if (product.stock === 0) return sendJson(res, 400, { error: 'Product is out of stock.' });

  const carts = await readJSON(FILES.carts);
  let entry = carts.find(c => c.key === key);
  if (!entry) { entry = { key, items: [] }; carts.push(entry); }

  const existing = entry.items.find(i => i.productId === productId);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + qty, product.stock);
  } else {
    entry.items.push({ productId, name: product.name, price: product.price, image: product.image, quantity: qty });
  }

  await writeJSON(FILES.carts, carts);
  const total = entry.items.reduce((s, i) => s + i.price * i.quantity, 0);
  sendJson(res, 200, { message: `${product.name} added to cart.`, cart: entry.items, total: +total.toFixed(2) });
};

// PUT /api/cart/update  { productId, quantity }
const updateCart = async (req, res) => {
  const key = await getCartKey(req);
  if (!key) return sendJson(res, 400, { error: 'Guest token required.' });

  const body = await parseBody(req);
  const productId = String(body.productId || '');
  const qty = parseInt(body.quantity);

  const carts = await readJSON(FILES.carts);
  const entry = carts.find(c => c.key === key);
  if (!entry) return sendJson(res, 404, { error: 'Cart not found.' });

  if (qty <= 0) {
    entry.items = entry.items.filter(i => i.productId !== productId);
  } else {
    const item = entry.items.find(i => i.productId === productId);
    if (item) item.quantity = qty;
  }

  await writeJSON(FILES.carts, carts);
  const total = entry.items.reduce((s, i) => s + i.price * i.quantity, 0);
  sendJson(res, 200, { cart: entry.items, total: +total.toFixed(2) });
};

// DELETE /api/cart/remove  { productId }
const removeFromCart = async (req, res) => {
  const key = await getCartKey(req);
  if (!key) return sendJson(res, 400, { error: 'Guest token required.' });

  const body = await parseBody(req);
  const productId = String(body.productId || '');

  const carts = await readJSON(FILES.carts);
  const entry = carts.find(c => c.key === key);
  if (entry) {
    entry.items = entry.items.filter(i => i.productId !== productId);
    await writeJSON(FILES.carts, carts);
  }
  sendJson(res, 200, { message: 'Item removed.', cart: entry ? entry.items : [] });
};

// POST /api/cart/clear
const clearCart = async (req, res) => {
  const key = await getCartKey(req);
  if (!key) return sendJson(res, 200, { message: 'Cart cleared.' });
  const carts = await readJSON(FILES.carts);
  const entry = carts.find(c => c.key === key);
  if (entry) { entry.items = []; await writeJSON(FILES.carts, carts); }
  sendJson(res, 200, { message: 'Cart cleared.' });
};

// POST /api/wishlist/toggle  { productId }
const toggleWishlist = async (req, res) => {
  const key = await getCartKey(req);
  if (!key) return sendJson(res, 400, { error: 'Guest token required.' });

  const body = await parseBody(req);
  const productId = String(body.productId || '');

  const products = await readJSON(FILES.products);
  const product = products.find(p => p.id === productId);
  if (!product) return sendJson(res, 404, { error: 'Product not found.' });

  const lists = await readJSON(FILES.wishlists);
  let entry = lists.find(w => w.key === key);
  if (!entry) { entry = { key, items: [] }; lists.push(entry); }

  const idx = entry.items.findIndex(i => i.productId === productId);
  let action;
  if (idx >= 0) {
    entry.items.splice(idx, 1);
    action = 'removed';
  } else {
    entry.items.push({ productId, name: product.name, price: product.price, image: product.image });
    action = 'added';
  }

  await writeJSON(FILES.wishlists, lists);
  sendJson(res, 200, { action, wishlist: entry.items, count: entry.items.length });
};

// GET /api/wishlist
const getWishlist = async (req, res) => {
  const key = await getCartKey(req);
  if (!key) return sendJson(res, 200, { wishlist: [], count: 0 });
  const lists = await readJSON(FILES.wishlists);
  const entry = lists.find(w => w.key === key);
  const wishlist = entry ? entry.items : [];
  sendJson(res, 200, { wishlist, count: wishlist.length });
};

// POST /api/orders/checkout
const checkout = async (req, res) => {
  const key = await getCartKey(req);
  if (!key) return sendJson(res, 400, { error: 'Guest token required.' });

  const body = await parseBody(req);
  const { shipping, payment } = body;

  // Validate shipping
  if (!shipping || !shipping.name || !shipping.address || !shipping.city || !shipping.zip || !shipping.phone) {
    return sendJson(res, 400, { error: 'All shipping fields are required.' });
  }
  // Validate payment (simulated – just check basic format)
  if (!payment || !payment.cardNumber || !payment.expiry || !payment.cvv) {
    return sendJson(res, 400, { error: 'All payment fields are required.' });
  }
  const cardDigits = payment.cardNumber.replace(/\s/g, '');
  if (!/^\d{16}$/.test(cardDigits)) return sendJson(res, 400, { error: 'Invalid card number.' });
  if (!/^\d{3,4}$/.test(payment.cvv)) return sendJson(res, 400, { error: 'Invalid CVV.' });

  // Load cart
  const carts = await readJSON(FILES.carts);
  const entry = carts.find(c => c.key === key);
  if (!entry || !entry.items.length) return sendJson(res, 400, { error: 'Your cart is empty.' });

  // Check stock
  const products = await readJSON(FILES.products);
  for (const item of entry.items) {
    const p = products.find(x => x.id === item.productId);
    if (!p) return sendJson(res, 400, { error: `Product "${item.name}" no longer available.` });
    if (p.stock < item.quantity) return sendJson(res, 400, { error: `Insufficient stock for "${item.name}". Only ${p.stock} left.` });
  }

  // Deduct stock
  for (const item of entry.items) {
    const p = products.find(x => x.id === item.productId);
    p.stock -= item.quantity;
  }
  await writeJSON(FILES.products, products);

  // Create order
  const subtotal = entry.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping_cost = subtotal > 50 ? 0 : 5.99;
  const total = +(subtotal + shipping_cost).toFixed(2);

  const order = {
    id: 'ORD-' + uid().toUpperCase().slice(0, 8),
    key,
    items: [...entry.items],
    shipping,
    payment: { last4: cardDigits.slice(-4) },
    subtotal: +subtotal.toFixed(2),
    shippingCost: shipping_cost,
    total,
    status: 'confirmed',
    placedAt: new Date().toISOString(),
    estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  };

  const orders = await readJSON(FILES.orders);
  orders.push(order);
  await writeJSON(FILES.orders, orders);

  // Clear cart
  entry.items = [];
  await writeJSON(FILES.carts, carts);

  // Send Email Receipt via Gmail SMTP
  // Credentials are loaded from environment variables: GMAIL_USER, GMAIL_PASS
  let emailSent = false;
  if (shipping.email && process.env.GMAIL_USER && process.env.GMAIL_PASS) {
    try {
      const nodemailer = require('nodemailer');
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_PASS,
        },
      });

      const itemsHtml = order.items.map(i => `
        <tr>
          <td style="padding:8px;border-bottom:1px solid #eee;">${i.name}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${i.quantity}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">$${(i.price * i.quantity).toFixed(2)}</td>
        </tr>`).join('');

      const mailOptions = {
        from: `"Maruthi Store" <${process.env.GMAIL_USER}>`,
        to: shipping.email,
        subject: `✅ Order Confirmed — ${order.id} | Maruthi Store`,
        html: `
          <div style="font-family:'Roboto',Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border:1px solid #e5e5e5;border-radius:8px;overflow:hidden;">
            <div style="background:#111;padding:30px 40px;text-align:center;">
              <h1 style="color:#c8962e;margin:0;font-size:2rem;letter-spacing:2px;">MARUTHI</h1>
              <p style="color:#aaa;margin:5px 0 0;">Premium Furniture Store</p>
            </div>
            <div style="padding:40px;">
              <h2 style="color:#111;margin-top:0;">Thank you, ${shipping.name}! 🎉</h2>
              <p style="color:#555;line-height:1.6;">Your order has been confirmed and is being prepared. Here's a summary of what you ordered:</p>

              <div style="background:#f9f9f9;border-radius:6px;padding:20px;margin:20px 0;">
                <p style="margin:0 0 5px;font-size:0.85rem;color:#999;text-transform:uppercase;letter-spacing:1px;">Order ID</p>
                <p style="margin:0;font-size:1.1rem;font-weight:bold;color:#111;">${order.id}</p>
              </div>

              <table style="width:100%;border-collapse:collapse;">
                <thead>
                  <tr style="background:#f0f0f0;">
                    <th style="padding:10px 8px;text-align:left;font-size:0.85rem;color:#555;">Product</th>
                    <th style="padding:10px 8px;text-align:center;font-size:0.85rem;color:#555;">Qty</th>
                    <th style="padding:10px 8px;text-align:right;font-size:0.85rem;color:#555;">Total</th>
                  </tr>
                </thead>
                <tbody>${itemsHtml}</tbody>
                <tfoot>
                  <tr>
                    <td colspan="2" style="padding:10px 8px;text-align:right;color:#555;">Subtotal:</td>
                    <td style="padding:10px 8px;text-align:right;">$${order.subtotal.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td colspan="2" style="padding:10px 8px;text-align:right;color:#555;">Shipping:</td>
                    <td style="padding:10px 8px;text-align:right;">${order.shippingCost === 0 ? '<span style="color:green;">FREE</span>' : '$' + order.shippingCost.toFixed(2)}</td>
                  </tr>
                  <tr style="background:#fff3e0;">
                    <td colspan="2" style="padding:12px 8px;text-align:right;font-weight:bold;font-size:1.1rem;">Order Total:</td>
                    <td style="padding:12px 8px;text-align:right;font-weight:bold;font-size:1.1rem;color:#c8962e;">$${order.total.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>

              <div style="margin:25px 0;padding:20px;border:1px solid #e5e5e5;border-radius:6px;">
                <h4 style="margin:0 0 10px;color:#111;">📦 Shipping To:</h4>
                <p style="margin:0;color:#555;line-height:1.8;">
                  ${shipping.name}<br>
                  ${shipping.address}<br>
                  ${shipping.city}, ${shipping.zip}<br>
                  📞 ${shipping.phone}
                </p>
              </div>

              <div style="text-align:center;background:#f9f9f9;padding:15px;border-radius:6px;">
                <p style="margin:0;color:#555;">🚚 Estimated Delivery: <strong>${order.estimatedDelivery}</strong></p>
              </div>
            </div>
            <div style="background:#111;padding:20px;text-align:center;">
              <p style="color:#666;margin:0;font-size:0.85rem;">© 2024 Maruthi Store. All rights reserved.</p>
            </div>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
      emailSent = true;
      console.log(`📧 Receipt sent to ${shipping.email} for order ${order.id}`);
    } catch (err) {
      console.error('Failed to send email receipt:', err.message);
    }
  }

  sendJson(res, 201, {
    message: 'Order placed successfully!',
    orderId: order.id,
    total: order.total,
    estimatedDelivery: order.estimatedDelivery,
    emailSent,
    order,
  });
};

// GET /api/orders
const getOrders = async (req, res) => {
  const key = await getCartKey(req);
  if (!key) return sendJson(res, 200, { orders: [] });
  const orders = await readJSON(FILES.orders);
  const myOrders = orders.filter(o => o.key === key);
  sendJson(res, 200, { orders: myOrders.reverse() });
};

// POST /api/subscribe
const subscribe = async (req, res) => {
  const body = await parseBody(req);
  const email = String(body.email || '').trim().toLowerCase();
  if (!isValidEmail(email)) return sendJson(res, 400, { error: 'Please provide a valid email address.' });

  const subs = await readJSON(FILES.subscriptions);
  if (subs.some(s => s.email === email)) return sendJson(res, 409, { error: 'Already subscribed!' });

  subs.push({ email, subscribedAt: new Date().toISOString() });
  await writeJSON(FILES.subscriptions, subs);
  sendJson(res, 200, { message: 'Subscribed! Thank you for joining Maruthi.' });
};

// ─────────────────────────────────────────────────────────────────────────────
// Main Router
// ─────────────────────────────────────────────────────────────────────────────
const router = async (req, res) => {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Guest-Token',
    });
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const { pathname } = url;
  const method = req.method.toUpperCase();

  // Product routes
  if (pathname === '/api/products' && method === 'GET') return getProducts(req, res, url);
  if (pathname.startsWith('/api/products/') && method === 'GET') {
    return getProduct(req, res, pathname.replace('/api/products/', ''));
  }

  // Auth routes
  if (pathname === '/api/auth/register' && method === 'POST') return register(req, res);
  if (pathname === '/api/auth/login'    && method === 'POST') return login(req, res);
  if (pathname === '/api/auth/me'       && method === 'GET')  return getMe(req, res);
  if (pathname === '/api/auth/logout'   && method === 'POST') return logout(req, res);

  // Cart routes
  if (pathname === '/api/cart'          && method === 'GET')    return getCart(req, res);
  if (pathname === '/api/cart/add'      && method === 'POST')   return addToCart(req, res);
  if (pathname === '/api/cart/update'   && method === 'PUT')    return updateCart(req, res);
  if (pathname === '/api/cart/remove'   && method === 'DELETE') return removeFromCart(req, res);
  if (pathname === '/api/cart/clear'    && method === 'POST')   return clearCart(req, res);

  // Wishlist routes
  if (pathname === '/api/wishlist'         && method === 'GET')  return getWishlist(req, res);
  if (pathname === '/api/wishlist/toggle'  && method === 'POST') return toggleWishlist(req, res);

  // Order routes
  if (pathname === '/api/orders/checkout' && method === 'POST') return checkout(req, res);
  if (pathname === '/api/orders'          && method === 'GET')  return getOrders(req, res);

  // Newsletter
  if ((pathname === '/api/subscribe' || pathname === '/api/newsletter') && method === 'POST') {
    return subscribe(req, res);
  }

  // Unknown API
  if (pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'API endpoint not found.' });

  // Static files
  return serveStatic(req, res, pathname);
};

// ─────────────────────────────────────────────────────────────────────────────
// Start server
// ─────────────────────────────────────────────────────────────────────────────
bootstrap().then(() => {
  const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
  const server = http.createServer(async (req, res) => {
    try {
      await router(req, res);
    } catch (err) {
      console.error('[ERROR]', err.message);
      sendJson(res, 500, { error: 'Internal server error.' });
    }
  });
  server.listen(PORT, () => {
    console.log(`\n🛒  Maruthi E-Commerce Server`);
    console.log(`    Running at: http://localhost:${PORT}`);
    console.log(`    Data dir:   ${DATA_DIR}\n`);
  });
});
