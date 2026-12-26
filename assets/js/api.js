/* ==========================================================================
   SKY GADGETS HUB — Hybrid PHP API & Static Fallback Client
   Automatically uses PHP REST endpoints (/api/*.php) when hosted on a PHP
   server, and seamlessly falls back to data/products.json + localStorage
   when hosted on GitHub Pages so phones always get 100% full interactivity!
   ========================================================================== */

const SkyAPI = (() => {
  const STORE_CONFIG = Object.freeze({
    brandName: 'Sky Gadgets',
    brandFull: 'Sky Gadgets Hub',
    whatsappDisplay: '0812 080 6046',
    whatsappRaw: '08120806046',
    whatsappIntl: '2348120806046',
    email: 'Skygadgetshub@gmail.com',
    location: 'Shop AA14, Everyday Supermarket, Choba, Port Harcourt',
    mapQuery: 'Everyday Supermarket, Choba, Port Harcourt, Rivers State, Nigeria',
    shopCoords: Object.freeze({ lat: 4.8965, lng: 6.9125 }),
    tiktokUrl: 'https://www.tiktok.com/@sky_gadgets_hub?_r=1&_t=ZS-9CPJINShnNg',
    instagramUrl: 'https://www.instagram.com/sky_gadgets_hub?gwpx=Y2sxYnd6c2hmdmI3&utm_source=qr',
    agencyCredit: 'digimadi.media'
  });

  let phpBackendAvailable = null;
  let cachedProducts = null;
  let cachedBrands = null;

  async function detectPhpBackend() {
    if (phpBackendAvailable !== null) return phpBackendAvailable;
    // On github.io or file://, skip probing PHP to stay instant
    if (
      location.protocol === 'file:' ||
      location.hostname.endsWith('github.io')
    ) {
      phpBackendAvailable = false;
      return false;
    }
    try {
      const res = await fetch('api/health.php', { method: 'GET', cache: 'no-store' });
      if (!res.ok) {
        phpBackendAvailable = false;
        return false;
      }
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        phpBackendAvailable = false;
        return false;
      }
      const data = await res.json();
      phpBackendAvailable = Boolean(data && data.status === 'ok' && data.backend === 'php');
    } catch {
      phpBackendAvailable = false;
    }
    return phpBackendAvailable;
  }

  async function getProducts(filters = {}) {
    const isPhp = await detectPhpBackend();
    if (isPhp) {
      try {
        const qs = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => {
          if (v !== undefined && v !== null && v !== '') qs.set(k, v);
        });
        const res = await fetch(`api/products.php${qs.toString() ? '?' + qs.toString() : ''}`);
        if (res.ok) {
          const json = await res.json();
          if (json && Array.isArray(json.products)) return json.products;
        }
      } catch {
        // fallback below
      }
    }

    if (!cachedProducts) {
      const res = await fetch('data/products.json?v=5');
      cachedProducts = await res.json();
    }

    let list = [...cachedProducts];

    if (filters.category && filters.category !== 'all') {
      if (filters.category === 'deals') {
        list = list.filter(p => p.isFlashDeal || p.discount >= 10);
      } else if (filters.category === 'budget') {
        list = list.filter(p => p.price < 1000000);
      } else if (filters.category === 'apple') {
        list = list.filter(p => p.brand.toLowerCase() === 'apple');
      } else {
        list = list.filter(p => p.category === filters.category || p.subcategory === filters.category);
      }
    }

    if (filters.brand && filters.brand !== 'all') {
      list = list.filter(p => p.brand.toLowerCase() === filters.brand.toLowerCase());
    }

    if (filters.condition && filters.condition !== 'all') {
      const c = filters.condition.toLowerCase();
      list = list.filter(p => p.condition.toLowerCase().includes(c));
    }

    if (filters.maxPrice) {
      const maxP = Number(filters.maxPrice);
      if (!Number.isNaN(maxP) && maxP > 0) list = list.filter(p => p.price <= maxP);
    }

    if (filters.q) {
      const q = filters.q.toLowerCase().trim();
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    }

    if (filters.sort) {
      if (filters.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
      else if (filters.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
      else if (filters.sort === 'discount') list.sort((a, b) => (b.discount || 0) - (a.discount || 0));
      else if (filters.sort === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return list;
  }

  async function getProductById(id) {
    const products = await getProducts();
    return products.find(p => p.id === id) || products[0];
  }

  async function getBrands() {
    if (!cachedBrands) {
      const res = await fetch('data/brands.json');
      cachedBrands = await res.json();
    }
    const products = await getProducts();
    return cachedBrands.map(b => ({
      ...b,
      count: products.filter(p => p.brand.toLowerCase() === b.name.toLowerCase()).length
    }));
  }

  async function createOrder(payload) {
    const isPhp = await detectPhpBackend();
    if (isPhp) {
      try {
        const res = await fetch('api/orders.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const data = await res.json();
          saveOrderLocally(data.order);
          return data;
        }
      } catch {
        // fallback below
      }
    }

    const orderId = 'SKY-' + Math.floor(100000 + Math.random() * 900000);
    const order = {
      orderId,
      status: 'Order Confirmed',
      stepIndex: 1,
      createdAt: new Date().toISOString(),
      ...payload
    };
    saveOrderLocally(order);
    return { success: true, mode: 'static', order };
  }

  function saveOrderLocally(order) {
    if (!order || !order.orderId) return;
    const existing = JSON.parse(localStorage.getItem('sky_orders') || '[]');
    const filtered = existing.filter(o => o.orderId !== order.orderId);
    filtered.unshift(order);
    localStorage.setItem('sky_orders', JSON.stringify(filtered.slice(0, 40)));
  }

  function getRecentOrders() {
    try { return JSON.parse(localStorage.getItem('sky_orders') || '[]'); } catch { return []; }
  }

  async function createWhatsAppOrderToken({ items, total, customerName = 'WhatsApp Customer', note = '' }) {
    const cleanItems = Array.isArray(items) ? items : [];
    const computedTotal = Number(total || cleanItems.reduce((s, i) => s + (Number(i.price || 0) * Number(i.qty || 1)), 0));
    const user = typeof SkyAuth !== 'undefined' ? SkyAuth.getCurrentUser() : null;

    const payload = {
      customerName: user?.name || customerName,
      phone: user?.phone || STORE_CONFIG.whatsappRaw,
      email: user?.email || '',
      deliveryMethod: 'WhatsApp Express Order',
      deliveryLocation: 'Confirmed via WhatsApp (Port Harcourt / Nationwide)',
      paymentMethod: 'Confirm & Pay via WhatsApp',
      channel: 'whatsapp',
      items: cleanItems,
      total: computedTotal
    };

    const res = await createOrder(payload);
    const order = res.order;
    const baseUrl = location.origin && location.origin !== 'null'
      ? `${location.origin}${location.pathname.replace(/[^/]*$/, '')}`
      : 'https://amadipromise16.github.io/skygadgets/';
    const trackUrl = `${baseUrl}track-order.html?id=${encodeURIComponent(order.orderId)}`;

    const lines = cleanItems.map((i, idx) => {
      const opts = [i.storage, i.color, i.condition].filter(Boolean).join(', ');
      return `${idx + 1}. ${i.title}${opts ? ` (${opts})` : ''} x${i.qty || 1} — ${formatNaira(Number(i.price || 0) * Number(i.qty || 1))}`;
    }).join('\n');

    const msg = [
      `Hello Sky Gadgets Hub! I want to place an order:`,
      '',
      lines,
      '',
      `Total: ${formatNaira(computedTotal)}`,
      `Order Tracking Token: ${order.orderId}`,
      `Track Order: ${trackUrl}`,
      note ? `\nNote: ${note}` : ''
    ].filter(Boolean).join('\n');

    return {
      order,
      token: order.orderId,
      trackUrl,
      whatsappUrl: buildWhatsAppUrl(msg)
    };
  }

  async function trackOrder(orderId) {
    const cleanId = (orderId || '').trim().toUpperCase();
    const isPhp = await detectPhpBackend();
    if (isPhp) {
      try {
        const res = await fetch(`api/track.php?order_id=${encodeURIComponent(cleanId)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.found) return data;
        }
      } catch {
        // fallback below
      }
    }

    const demoOrders = {
      'SKY-202601': {
        orderId: 'SKY-202601',
        customerName: 'Chinedu Okafor',
        deliveryLocation: 'Shop AA14, Everyday Supermarket, Choba, Port Harcourt',
        status: 'Out for Delivery',
        stepIndex: 3,
        createdAt: '2026-12-17T10:15:00Z',
        total: 765000,
        items: [{ title: 'UK Used MacBook Air 2020 M1 (8GB / 256GB SSD)', qty: 1, price: 765000 }]
      },
      'SKY-PH8842': {
        orderId: 'SKY-PH8842',
        customerName: 'Precious Eze',
        deliveryLocation: 'New GRA, Port Harcourt',
        status: 'Delivered',
        stepIndex: 4,
        createdAt: '2026-12-14T14:40:00Z',
        total: 1233200,
        items: [
          { title: 'Apple iPhone 14 Pro Max 6GB Physical + eSIM', qty: 1, price: 863200 },
          { title: 'Apple AirPods Pro 3', qty: 1, price: 370000 }
        ]
      }
    };

    const localOrders = JSON.parse(localStorage.getItem('sky_orders') || '[]');
    const localMatch = localOrders.find(o => o.orderId.toUpperCase() === cleanId);
    if (localMatch) return { found: true, order: localMatch };
    if (demoOrders[cleanId]) return { found: true, order: demoOrders[cleanId] };
    return { found: false, message: 'No order found with that tracking ID. Need help? Chat with Sky Gadgets on WhatsApp.' };
  }

  async function submitContact(payload) {
    const isPhp = await detectPhpBackend();
    if (isPhp) {
      try {
        const res = await fetch('api/contact.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) return await res.json();
      } catch {
        // fallback below
      }
    }
    const msgs = JSON.parse(localStorage.getItem('sky_messages') || '[]');
    msgs.unshift({ ...payload, createdAt: new Date().toISOString() });
    localStorage.setItem('sky_messages', JSON.stringify(msgs.slice(0, 20)));
    return { success: true, message: 'Message received! You can also send it directly to our WhatsApp for a 2-minute reply.' };
  }

  async function subscribeNewsletter(email) {
    const isPhp = await detectPhpBackend();
    if (isPhp) {
      try {
        const res = await fetch('api/newsletter.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        if (res.ok) return await res.json();
      } catch {
        // fallback below
      }
    }
    const subs = JSON.parse(localStorage.getItem('sky_subscribers') || '[]');
    if (!subs.includes(email)) subs.push(email);
    localStorage.setItem('sky_subscribers', JSON.stringify(subs));
    return { success: true, message: 'Welcome to Sky Gadgets Deals! Weekly MacBook & iPhone drops sent straight to you.' };
  }

  async function submitReview(productId, review) {
    const isPhp = await detectPhpBackend();
    if (isPhp) {
      try {
        const res = await fetch('api/reviews.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId, ...review })
        });
        if (res.ok) return await res.json();
      } catch {
        // fallback below
      }
    }
    const store = JSON.parse(localStorage.getItem('sky_reviews') || '{}');
    if (!store[productId]) store[productId] = [];
    const saved = { ...review, date: 'Just now' };
    store[productId].unshift(saved);
    localStorage.setItem('sky_reviews', JSON.stringify(store));
    return { success: true, review: saved };
  }

  async function getReviews(productId) {
    const local = getLocalReviews(productId);
    const isPhp = await detectPhpBackend();
    if (isPhp) {
      try {
        const res = await fetch(`api/reviews.php?productId=${encodeURIComponent(productId)}`);
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.reviews)) {
            return data.reviews;
          }
        }
      } catch {
        // fallback to local
      }
    }
    return local;
  }

  function getLocalReviews(productId) {
    const store = JSON.parse(localStorage.getItem('sky_reviews') || '{}');
    return store[productId] || [];
  }

  function formatNaira(num) {
    return '₦' + Number(num || 0).toLocaleString('en-NG');
  }

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${STORE_CONFIG.whatsappIntl}?text=${encodeURIComponent(message)}`;
  }

  return {
    STORE_CONFIG,
    detectPhpBackend,
    getProducts,
    getProductById,
    getBrands,
    createOrder,
    createWhatsAppOrderToken,
    getRecentOrders,
    trackOrder,
    submitContact,
    subscribeNewsletter,
    submitReview,
    getReviews,
    getLocalReviews,
    formatNaira,
    buildWhatsAppUrl
  };
})();
window.SkyAPI = SkyAPI;
