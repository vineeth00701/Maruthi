'use strict';

/**
 * Maruthi E-Commerce Frontend
 * Full client-side logic: cart, wishlist, auth, checkout, search, newsletter
 */

// ─────────────────────────────────────────────────────────────────────────────
// Constants & State
// ─────────────────────────────────────────────────────────────────────────────
const API = '';  // Same origin

// Guest session token (persisted in localStorage)
const getGuestToken = () => {
  let t = localStorage.getItem('maruthi_guest');
  if (!t) { t = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2); localStorage.setItem('maruthi_guest', t); }
  return t;
};

const getAuthToken = () => localStorage.getItem('maruthi_auth_token') || null;
const getUserData  = () => { try { return JSON.parse(localStorage.getItem('maruthi_user') || 'null'); } catch { return null; } };
const setAuth = (token, user) => { localStorage.setItem('maruthi_auth_token', token); localStorage.setItem('maruthi_user', JSON.stringify(user)); };
const clearAuth = () => { localStorage.removeItem('maruthi_auth_token'); localStorage.removeItem('maruthi_user'); };

const headers = () => {
  const h = { 'Content-Type': 'application/json', 'X-Guest-Token': getGuestToken() };
  const token = getAuthToken();
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
};

// ─────────────────────────────────────────────────────────────────────────────
// Utility: addEventOnElem (original helper preserved)
// ─────────────────────────────────────────────────────────────────────────────
const addEventOnElem = (elem, type, callback) => {
  if (!elem) return;
  if (elem.length > 1) {
    for (let i = 0; i < elem.length; i++) elem[i].addEventListener(type, callback);
  } else {
    elem.addEventListener(type, callback);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Toast notifications
// ─────────────────────────────────────────────────────────────────────────────
let toastTimer;
const toast = (msg, type = 'success') => {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.className = `toast toast-${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
};

// ─────────────────────────────────────────────────────────────────────────────
// Navbar toggle (original logic)
// ─────────────────────────────────────────────────────────────────────────────
const navbar    = document.querySelector('[data-navbar]');
const navTogglers = document.querySelectorAll('[data-nav-toggler]');
const navbarLinks = document.querySelectorAll('[data-nav-link]');
const overlay   = document.querySelector('[data-overlay]');

const toggleNavbar = () => {
  navbar?.classList.toggle('active');
  overlay?.classList.toggle('active');
  document.body.classList.toggle('active');
};
const closeNavbar = () => {
  navbar?.classList.remove('active');
  overlay?.classList.remove('active');
  document.body.classList.remove('active');
};
addEventOnElem(navTogglers, 'click', toggleNavbar);
addEventOnElem(navbarLinks, 'click', closeNavbar);

// ─────────────────────────────────────────────────────────────────────────────
// Header scroll & back-to-top (original logic)
// ─────────────────────────────────────────────────────────────────────────────
const header      = document.querySelector('[data-header]');
const backTopBtn  = document.querySelector('[data-back-top-btn]');

window.addEventListener('scroll', () => {
  if (window.scrollY > 100) {
    header?.classList.add('active');
    backTopBtn?.classList.add('active');
  } else {
    header?.classList.remove('active');
    backTopBtn?.classList.remove('active');
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Product filter (original logic, preserved)
// ─────────────────────────────────────────────────────────────────────────────
const filterBtns = document.querySelectorAll('[data-filter-btn]');
const filterBox  = document.querySelector('[data-filter]');
let lastClickedFilterBtn = filterBtns[0];

const filter = function () {
  lastClickedFilterBtn?.classList.remove('active');
  this.classList.add('active');
  lastClickedFilterBtn = this;
  filterBox?.setAttribute('data-filter', this.dataset.filterBtn);
};
addEventOnElem(filterBtns, 'click', filter);

// ─────────────────────────────────────────────────────────────────────────────
// Drawer helpers
// ─────────────────────────────────────────────────────────────────────────────
const openDrawer = (drawerId, overlayId) => {
  document.getElementById(drawerId)?.classList.add('open');
  document.getElementById(overlayId)?.classList.add('active');
  document.body.classList.add('drawer-open');
};
const closeDrawer = (drawerId, overlayId) => {
  document.getElementById(drawerId)?.classList.remove('open');
  document.getElementById(overlayId)?.classList.remove('active');
  document.body.classList.remove('drawer-open');
};

const openModal = (modalId, overlayId) => {
  document.getElementById(modalId)?.classList.add('open');
  document.getElementById(overlayId)?.classList.add('active');
};
const closeModal = (modalId, overlayId) => {
  document.getElementById(modalId)?.classList.remove('open');
  document.getElementById(overlayId)?.classList.remove('active');
};

// ─────────────────────────────────────────────────────────────────────────────
// Badge update
// ─────────────────────────────────────────────────────────────────────────────
const updateCartBadge = (count) => {
  const badge = document.getElementById('cartBadge');
  if (badge) badge.textContent = count;
};
const updateWishlistBadge = (count) => {
  const badge = document.getElementById('wishlistBadge');
  if (badge) badge.textContent = count;
};

// ─────────────────────────────────────────────────────────────────────────────
// CART
// ─────────────────────────────────────────────────────────────────────────────
const renderCart = async () => {
  try {
    const res = await fetch(`${API}/api/cart`, { headers: headers() });
    const data = await res.json();
    const body  = document.getElementById('cartBody');
    const total = document.getElementById('cartTotal');
    if (!body) return;

    updateCartBadge(data.cart.reduce((s, i) => s + i.quantity, 0));

    if (!data.cart.length) {
      body.innerHTML = '<div class="empty-state"><ion-icon name="bag-handle-outline"></ion-icon><p>Your cart is empty</p></div>';
      if (total) total.textContent = '$0.00';
      return;
    }

    body.innerHTML = data.cart.map(item => `
      <div class="cart-item" data-product-id="${item.productId}">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='./assets/images/product-1.jpg'">
        <div class="cart-item-info">
          <p class="cart-item-name">${item.name}</p>
          <p class="cart-item-price">$${item.price.toFixed(2)}</p>
          <div class="cart-qty-controls">
            <button class="qty-btn" data-action="dec" data-pid="${item.productId}">−</button>
            <span class="qty-value">${item.quantity}</span>
            <button class="qty-btn" data-action="inc" data-pid="${item.productId}" data-qty="${item.quantity}">+</button>
          </div>
        </div>
        <button class="cart-remove-btn" data-pid="${item.productId}" aria-label="Remove item">
          <ion-icon name="trash-outline"></ion-icon>
        </button>
      </div>
    `).join('');

    if (total) total.textContent = `$${data.total.toFixed(2)}`;

    // Bind quantity and remove buttons
    body.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.pid;
        const action = btn.dataset.action;
        const item = data.cart.find(i => i.productId === pid);
        if (!item) return;
        const newQty = action === 'inc' ? item.quantity + 1 : item.quantity - 1;
        await fetch(`${API}/api/cart/update`, {
          method: 'PUT',
          headers: headers(),
          body: JSON.stringify({ productId: pid, quantity: newQty }),
        });
        renderCart();
      });
    });

    body.querySelectorAll('.cart-remove-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        await fetch(`${API}/api/cart/remove`, {
          method: 'DELETE',
          headers: headers(),
          body: JSON.stringify({ productId: btn.dataset.pid }),
        });
        toast('Item removed from cart.', 'info');
        renderCart();
      });
    });
  } catch (e) {
    console.error('Cart error:', e);
  }
};

const addToCart = async (productId) => {
  try {
    const res = await fetch(`${API}/api/cart/add`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ productId, quantity: 1 }),
    });
    const data = await res.json();
    if (res.ok) {
      toast(data.message || 'Added to cart!', 'success');
      updateCartBadge(data.cart.reduce((s, i) => s + i.quantity, 0));
    } else {
      toast(data.error || 'Could not add to cart.', 'error');
    }
  } catch (e) {
    toast('Network error.', 'error');
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// WISHLIST
// ─────────────────────────────────────────────────────────────────────────────
const renderWishlist = async () => {
  try {
    const res = await fetch(`${API}/api/wishlist`, { headers: headers() });
    const data = await res.json();
    const body = document.getElementById('wishlistBody');
    if (!body) return;

    updateWishlistBadge(data.count);

    if (!data.wishlist.length) {
      body.innerHTML = '<div class="empty-state"><ion-icon name="heart-outline"></ion-icon><p>Your wishlist is empty</p></div>';
      return;
    }

    body.innerHTML = data.wishlist.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='./assets/images/product-1.jpg'">
        <div class="cart-item-info">
          <p class="cart-item-name">${item.name}</p>
          <p class="cart-item-price">$${item.price.toFixed(2)}</p>
          <button class="btn-outline-sm move-to-cart-btn" data-pid="${item.productId}">Add to Cart</button>
        </div>
        <button class="cart-remove-btn wishlist-remove-btn" data-pid="${item.productId}" aria-label="Remove from wishlist">
          <ion-icon name="heart-dislike-outline"></ion-icon>
        </button>
      </div>
    `).join('');

    body.querySelectorAll('.move-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        await addToCart(btn.dataset.pid);
      });
    });

    body.querySelectorAll('.wishlist-remove-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const res = await fetch(`${API}/api/wishlist/toggle`, {
          method: 'POST',
          headers: headers(),
          body: JSON.stringify({ productId: btn.dataset.pid }),
        });
        const data = await res.json();
        updateWishlistBadge(data.count || 0);
        updateHeartButtons();
        renderWishlist();
      });
    });
  } catch (e) {
    console.error('Wishlist error:', e);
  }
};

const toggleWishlist = async (productId) => {
  try {
    const res = await fetch(`${API}/api/wishlist/toggle`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ productId }),
    });
    const data = await res.json();
    if (res.ok) {
      const msg = data.action === 'added' ? 'Added to wishlist!' : 'Removed from wishlist.';
      toast(msg, data.action === 'added' ? 'success' : 'info');
      updateWishlistBadge(data.count);
      updateHeartButtons();
    } else {
      toast(data.error || 'Error.', 'error');
    }
  } catch {
    toast('Network error.', 'error');
  }
};

const updateHeartButtons = async () => {
  try {
    const res = await fetch(`${API}/api/wishlist`, { headers: headers() });
    const data = await res.json();
    const ids = new Set(data.wishlist.map(i => i.productId));
    document.querySelectorAll('[data-wishlist-btn]').forEach(btn => {
      const pid = btn.dataset.wishlistBtn;
      btn.classList.toggle('active', ids.has(pid));
      const icon = btn.querySelector('ion-icon');
      if (icon) icon.setAttribute('name', ids.has(pid) ? 'heart' : 'heart-outline');
    });
  } catch {}
};

// ─────────────────────────────────────────────────────────────────────────────
// AUTH MODAL
// ─────────────────────────────────────────────────────────────────────────────
const updateUserBtn = () => {
  const user = getUserData();
  const btn = document.getElementById('userBtn');
  if (!btn) return;
  if (user) {
    btn.setAttribute('title', `${user.name} (click to logout)`);
    btn.style.color = 'var(--gold, #c8962e)';
  } else {
    btn.removeAttribute('title');
    btn.style.color = '';
  }
};

document.getElementById('userBtn')?.addEventListener('click', () => {
  const user = getUserData();
  if (user) {
    if (confirm(`Logged in as ${user.name}.\n\nClick OK to logout.`)) {
      fetch(`${API}/api/auth/logout`, { method: 'POST', headers: headers() });
      clearAuth();
      updateUserBtn();
      toast('Logged out.', 'info');
    }
  } else {
    openModal('authModal', 'authOverlay');
  }
});

document.getElementById('authOverlay')?.addEventListener('click', () => closeModal('authModal', 'authOverlay'));
document.getElementById('authCloseBtn')?.addEventListener('click', () => closeModal('authModal', 'authOverlay'));

// Auth tab switching
document.querySelectorAll('[data-auth-tab]').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('[data-auth-tab]').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const target = tab.dataset.authTab;
    document.getElementById('loginForm').classList.toggle('hidden', target !== 'login');
    document.getElementById('registerForm').classList.toggle('hidden', target !== 'register');
  });
});

// Login
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('loginError');
  errEl.textContent = '';
  const email    = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  try {
    const res  = await fetch(`${API}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    const data = await res.json();
    if (res.ok) {
      setAuth(data.token, data.user);
      updateUserBtn();
      closeModal('authModal', 'authOverlay');
      toast(`Welcome back, ${data.user.name}!`, 'success');
    } else {
      errEl.textContent = data.error || 'Login failed.';
    }
  } catch {
    errEl.textContent = 'Network error.';
  }
});

// Register
document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('registerError');
  errEl.textContent = '';
  const name     = document.getElementById('regName').value;
  const email    = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  try {
    const res  = await fetch(`${API}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password }) });
    const data = await res.json();
    if (res.ok) {
      setAuth(data.token, data.user);
      updateUserBtn();
      closeModal('authModal', 'authOverlay');
      toast(`Welcome, ${data.user.name}! Account created.`, 'success');
    } else {
      errEl.textContent = data.error || 'Registration failed.';
    }
  } catch {
    errEl.textContent = 'Network error.';
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// CART DRAWER
// ─────────────────────────────────────────────────────────────────────────────
document.getElementById('cartBtn')?.addEventListener('click', () => {
  renderCart();
  openDrawer('cartDrawer', 'cartOverlay');
});
document.getElementById('cartCloseBtn')?.addEventListener('click',   () => closeDrawer('cartDrawer', 'cartOverlay'));
document.getElementById('cartOverlay')?.addEventListener('click',    () => closeDrawer('cartDrawer', 'cartOverlay'));

// ─────────────────────────────────────────────────────────────────────────────
// WISHLIST DRAWER
// ─────────────────────────────────────────────────────────────────────────────
document.getElementById('wishlistBtn')?.addEventListener('click', () => {
  renderWishlist();
  openDrawer('wishlistDrawer', 'wishlistOverlay');
});
document.getElementById('wishlistCloseBtn')?.addEventListener('click', () => closeDrawer('wishlistDrawer', 'wishlistOverlay'));
document.getElementById('wishlistOverlay')?.addEventListener('click',  () => closeDrawer('wishlistDrawer', 'wishlistOverlay'));

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT CARD BUTTONS — wire up all add-to-cart and wishlist buttons
// Each product card needs a data-product-id on the <li> element.
// We use a map derived from the DOM order matching the product list.
// ─────────────────────────────────────────────────────────────────────────────
const PRODUCT_IDS = [
  'p1','p2','p3','p4','p5','p6','p7','p8','p9','p10',
  'p11','p12','p13','p14','p15','p16','p17','p18','p19'
];

const initProductButtons = () => {
  const productItems = document.querySelectorAll('.product-list > li');

  productItems.forEach((li, idx) => {
    const productId = PRODUCT_IDS[idx];
    if (!productId) return;
    li.dataset.productId = productId;

    // "Add" button (plus icon) → add to cart
    const addBtns = li.querySelectorAll('.card-action-btn[aria-label="add to cart"]');
    addBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        addToCart(productId);
      });
    });

    // Bag/cart icon button → also add to cart
    const bagBtns = li.querySelectorAll('.card-action-btn[title="add to cart"]');
    bagBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        addToCart(productId);
      });
    });

    // Heart/wishlist button
    const heartBtns = li.querySelectorAll('.card-action-btn[aria-label="add to whishlist"]');
    heartBtns.forEach(btn => {
      btn.dataset.wishlistBtn = productId;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleWishlist(productId);
      });
    });

    // Product card click → show product details page
    const cardLink = li.querySelector('a.card-banner');
    if (cardLink) {
      cardLink.setAttribute('href', `product.html?id=${productId}`);
    }
    const titleLink = li.querySelector('.card-title > a');
    if (titleLink) {
      titleLink.setAttribute('href', `product.html?id=${productId}`);
    }
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// CHECKOUT
// ─────────────────────────────────────────────────────────────────────────────
document.getElementById('checkoutBtn')?.addEventListener('click', async () => {
  closeDrawer('cartDrawer', 'cartOverlay');

  // Populate checkout summary
  const res  = await fetch(`${API}/api/cart`, { headers: headers() });
  const data = await res.json();
  const summary = document.getElementById('checkoutSummary');
  if (summary) {
    if (!data.cart.length) { toast('Your cart is empty.', 'error'); return; }
    const shippingCost = data.total > 50 ? 0 : 5.99;
    summary.innerHTML = `
      <div class="checkout-summary-items">
        ${data.cart.map(i => `<div class="summary-row"><span>${i.name} × ${i.quantity}</span><span>$${(i.price * i.quantity).toFixed(2)}</span></div>`).join('')}
        <div class="summary-row"><span>Shipping</span><span>${shippingCost === 0 ? 'FREE' : '$' + shippingCost.toFixed(2)}</span></div>
        <div class="summary-row total-row"><strong>Total</strong><strong>$${(data.total + shippingCost).toFixed(2)}</strong></div>
      </div>
    `;
  }
  openModal('checkoutModal', 'checkoutOverlay');
});

document.getElementById('checkoutCloseBtn')?.addEventListener('click',  () => closeModal('checkoutModal', 'checkoutOverlay'));
document.getElementById('checkoutOverlay')?.addEventListener('click',   () => closeModal('checkoutModal', 'checkoutOverlay'));

// Card number formatting
document.getElementById('cardNumber')?.addEventListener('input', (e) => {
  let v = e.target.value.replace(/\D/g, '').slice(0, 16);
  e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
});

// Expiry formatting
document.getElementById('cardExpiry')?.addEventListener('input', (e) => {
  let v = e.target.value.replace(/\D/g, '').slice(0, 4);
  if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
  e.target.value = v;
});

// Place order
document.getElementById('checkoutForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('checkoutError');
  const btn   = document.getElementById('placeOrderBtn');
  errEl.textContent = '';
  btn.disabled = true;
  btn.textContent = 'Processing…';

  const shipping = {
    name:    document.getElementById('shipName').value,
    email:   document.getElementById('shipEmail').value,
    address: document.getElementById('shipAddress').value,
    city:    document.getElementById('shipCity').value,
    zip:     document.getElementById('shipZip').value,
    phone:   document.getElementById('shipPhone').value,
  };
  const payment = {
    cardNumber: document.getElementById('cardNumber').value,
    expiry:     document.getElementById('cardExpiry').value,
    cvv:        document.getElementById('cardCvv').value,
  };

  try {
    const res  = await fetch(`${API}/api/orders/checkout`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ shipping, payment }),
    });
    const data = await res.json();
    if (res.ok) {
      closeModal('checkoutModal', 'checkoutOverlay');
      document.getElementById('successMsg').textContent =
        `Order ${data.orderId} confirmed! Total: $${data.total.toFixed(2)}. Estimated delivery: ${data.estimatedDelivery}.`;
      openModal('successModal', 'successOverlay');
      updateCartBadge(0);
      document.getElementById('checkoutForm').reset();
    } else {
      errEl.textContent = data.error || 'Order failed. Please try again.';
    }
  } catch {
    errEl.textContent = 'Network error. Please try again.';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Place Order';
  }
});

document.getElementById('successCloseBtn')?.addEventListener('click', () => {
  closeModal('successModal', 'successOverlay');
  renderCart();
});
document.getElementById('successOverlay')?.addEventListener('click', () => closeModal('successModal', 'successOverlay'));

// ─────────────────────────────────────────────────────────────────────────────
// NEWSLETTER FORMS
// ─────────────────────────────────────────────────────────────────────────────
const setupNewsletterForm = (form) => {
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailInput = form.querySelector('input[type="email"]');
    const email = emailInput?.value?.trim();
    if (!email) return;
    try {
      const res  = await fetch(`${API}/api/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      toast(data.message || data.error || 'Done!', res.ok ? 'success' : 'error');
      if (res.ok && emailInput) emailInput.value = '';
    } catch {
      toast('Network error.', 'error');
    }
  });
};

setupNewsletterForm(document.querySelector('.card-form'));
setupNewsletterForm(document.querySelector('.footer-form'));

// ─────────────────────────────────────────────────────────────────────────────
// SEARCH
// ─────────────────────────────────────────────────────────────────────────────
const searchInput = document.getElementById('searchInput');
let searchTimeout;
searchInput?.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    const query = searchInput.value.toLowerCase().trim();
    const productItems = document.querySelectorAll('.product-list > li');
    productItems.forEach(li => {
      const name = li.querySelector('.card-title')?.textContent.toLowerCase() || '';
      const cat  = li.className.toLowerCase();
      li.style.display = (!query || name.includes(query) || cat.includes(query)) ? '' : 'none';
    });
    // Scroll to product section if searching
    if (query) {
      document.getElementById('product')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, 300);
});

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT DETAILS PAGE LOGIC
// ─────────────────────────────────────────────────────────────────────────────
const initProductDetails = async () => {
  const container = document.getElementById('productDetailsContainer');
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  if (!productId) {
    container.innerHTML = '<div class="empty-state"><p>Product not found.</p><a href="shop.html" class="btn-primary">Return to Shop</a></div>';
    return;
  }

  try {
    const res = await fetch(`${API}/api/products`);
    const data = await res.json();
    const product = data.products.find(p => p.id === productId);

    if (!product) {
      container.innerHTML = '<div class="empty-state"><p>Product not found.</p><a href="shop.html" class="btn-primary">Return to Shop</a></div>';
      return;
    }

    container.innerHTML = `
      <div class="product-details-content">
        <div class="product-image-container">
          <img src="${product.image}" alt="${product.name}" onerror="this.src='./assets/images/product-1.jpg'">
        </div>
        <div class="product-info">
          <span class="card-badge">${product.category.toUpperCase()}</span>
          <h1>${product.name}</h1>
          <div class="price">$${product.price.toFixed(2)}</div>
          <p class="desc">Experience the best quality ${product.category} with our premium Maruthi collection. This product is designed to bring comfort and elegance to your living space, made from high-quality materials.</p>
          <div class="actions">
            <button class="btn-primary" id="pdAddToCartBtn">Add to Cart</button>
            <button class="btn-outline-sm" id="pdWishlistBtn" data-wishlist-btn="${product.id}" title="Add to Wishlist">
              <ion-icon name="heart-outline"></ion-icon>
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('pdAddToCartBtn').addEventListener('click', () => {
      addToCart(product.id);
    });

    document.getElementById('pdWishlistBtn').addEventListener('click', () => {
      toggleWishlist(product.id);
    });
    
    updateHeartButtons();

  } catch (e) {
    container.innerHTML = '<div class="empty-state"><p>Error loading product details.</p></div>';
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────────────────────
const init = async () => {
  updateUserBtn();
  initProductButtons();
  initProductDetails();

  // Load badge counts
  try {
    const [cartRes, wishRes] = await Promise.all([
      fetch(`${API}/api/cart`,     { headers: headers() }),
      fetch(`${API}/api/wishlist`, { headers: headers() }),
    ]);
    const cartData = await cartRes.json();
    const wishData = await wishRes.json();
    updateCartBadge(cartData.cart?.reduce((s, i) => s + i.quantity, 0) || 0);
    updateWishlistBadge(wishData.count || 0);
    updateHeartButtons();
  } catch (e) {
    console.warn('Could not load initial counts:', e.message);
  }
};

// Run after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}