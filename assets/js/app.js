/* ==========================================================================
   SKY GADGETS HUB — Shared Storefront UI, Cart, Wishlist, Checkout & Modals
   Clean Minimalist UI (No Top Promo/Utility Bars, Zero Emojis)
   ========================================================================== */

const SkyApp = (() => {
  const WA_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.88 11.88 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.18-3.47-8.42zM12.07 21.8h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.87 9.87 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.45 9.88-9.91 9.88zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/></svg>`;
  const IG_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`;
  const TT_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z"/></svg>`;

  const ICONS = {
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    heartFill: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    cart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
    cartSm: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
    menu: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></svg>`,
    close: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    eye: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
    chevronRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg>`,
    whatsapp: WA_SVG
  };

  let state = {
    cart: JSON.parse(localStorage.getItem('sky_cart') || '[]'),
    wishlist: JSON.parse(localStorage.getItem('sky_wishlist') || '[]'),
    allProducts: []
  };

  function persistState() {
    localStorage.setItem('sky_cart', JSON.stringify(state.cart));
    localStorage.setItem('sky_wishlist', JSON.stringify(state.wishlist));
    updateHeaderBadges();
  }

  function showToast(msg) {
    let container = document.getElementById('sky-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'sky-toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  }

  /* ========================================================================
     SHARED HEADER (STARTS DIRECTLY AT TOP!), COMPACT RIGHT MENU & FOOTER
     ======================================================================== */
  function renderChrome(activePage = 'home') {
    const headerHost = document.getElementById('sky-header-mount');
    const footerHost = document.getElementById('sky-footer-mount');
    const cfg = SkyAPI.STORE_CONFIG;

    if (headerHost) {
      headerHost.innerHTML = `
        <!-- Sticky Main Header: Starts Immediately at Top — Logo Left, Actions + Hamburger Right -->
        <header class="site-header">
          <div class="container header-inner">
            <a href="index.html" class="brand-logo" aria-label="Sky Gadgets Home">
              <img src="assets/images/logo-skygadgets-nav.png" alt="Sky Gadgets Logo" width="160" height="38">
            </a>

            <!-- Desktop Live Search -->
            <div class="header-search-desktop">
              <form class="search-box" id="desktop-search-form" autocomplete="off">
                <input type="search" id="desktop-search-input" placeholder="Search MacBooks, iPhones, Samsung, AirPods, iPads, PS5..." aria-label="Search products">
                <button type="submit" class="search-submit-btn">Search</button>
              </form>
              <div class="search-suggestions" id="desktop-search-suggestions"></div>
            </div>

            <!-- Right Controls: Search (Mobile), Wishlist, Cart, FAR-RIGHT HAMBURGER -->
            <div class="header-actions">
              <button type="button" class="icon-btn mobile-search-toggle" id="mobile-search-toggle" aria-label="Toggle Search">
                ${ICONS.search}
              </button>

              <button type="button" class="icon-btn" id="open-wishlist-btn" aria-label="Open Wishlist">
                ${ICONS.heart}
                <span class="badge-count empty" id="wishlist-badge">0</span>
              </button>

              <button type="button" class="icon-btn" id="open-account-btn" aria-label="Sign in to your account">
                ${ICONS.user}
              </button>

              <button type="button" class="icon-btn" id="open-cart-btn" aria-label="Open Cart">
                ${ICONS.cart}
                <span class="badge-count empty" id="cart-badge">0</span>
              </button>

              <!-- FAR-RIGHT HAMBURGER WITH COMPACT FLOATING DROPDOWN -->
              <div class="nav-menu-wrap">
                <button type="button" class="hamburger-btn" id="compact-nav-toggle" aria-label="Open Navigation Menu" aria-expanded="false" aria-controls="compact-nav-dropdown">
                  <span id="hamburger-icon-slot">${ICONS.menu}</span>
                </button>

                <nav class="compact-nav-dropdown" id="compact-nav-dropdown" aria-label="Sky Gadgets Pages">
                  <div class="nav-drop-group-label">Shop Sky Gadgets</div>
                  <ul class="nav-drop-list">
                    <li><a class="nav-drop-link ${activePage === 'home' ? 'active' : ''}" href="index.html"><span>Home</span>${ICONS.chevronRight}</a></li>
                    <li><a class="nav-drop-link ${activePage === 'apple' ? 'active' : ''}" href="shop.html?category=apple"><span>Apple Store</span>${ICONS.chevronRight}</a></li>
                    <li><a class="nav-drop-link ${activePage === 'laptops' ? 'active' : ''}" href="shop.html?category=laptops"><span>Laptops &amp; MacBooks</span>${ICONS.chevronRight}</a></li>
                    <li><a class="nav-drop-link ${activePage === 'iphones' ? 'active' : ''}" href="shop.html?category=iphones"><span>iPhones &amp; Phones</span>${ICONS.chevronRight}</a></li>
                    <li><a class="nav-drop-link ${activePage === 'ipads' ? 'active' : ''}" href="shop.html?category=ipads"><span>Apple iPads</span>${ICONS.chevronRight}</a></li>
                    <li><a class="nav-drop-link ${activePage === 'airpods' ? 'active' : ''}" href="shop.html?category=airpods"><span>AirPods &amp; Audio</span>${ICONS.chevronRight}</a></li>
                    <li><a class="nav-drop-link ${activePage === 'gaming' ? 'active' : ''}" href="shop.html?category=gaming"><span>PS5 &amp; Gaming</span>${ICONS.chevronRight}</a></li>
                    <li><a class="nav-drop-link ${activePage === 'brands' ? 'active' : ''}" href="brands.html"><span>All Brands</span>${ICONS.chevronRight}</a></li>
                  </ul>

                  <div class="nav-drop-divider"></div>
                  <div class="nav-drop-group-label">Support &amp; Info</div>
                  <ul class="nav-drop-list">
                    <li><a class="nav-drop-link ${activePage === 'track' ? 'active' : ''}" href="track-order.html"><span>Track Your Order</span>${ICONS.chevronRight}</a></li>
                    <li><a class="nav-drop-link ${activePage === 'help' ? 'active' : ''}" href="help.html"><span>Need Help / Support</span>${ICONS.chevronRight}</a></li>
                    <li><a class="nav-drop-link ${activePage === 'about' ? 'active' : ''}" href="about.html"><span>About Sky Gadgets</span>${ICONS.chevronRight}</a></li>
                    <li><a class="nav-drop-link ${activePage === 'contact' ? 'active' : ''}" href="contact.html"><span>Contact Us</span>${ICONS.chevronRight}</a></li>
                  </ul>

                  <div class="nav-drop-divider"></div>
                  <div class="nav-drop-cta-stack">
                    <button type="button" class="nav-drop-auth-cta" id="nav-auth-trigger">Sign In / Create Account</button>
                    <a class="nav-drop-wa-cta" href="${SkyAPI.buildWhatsAppUrl('Hello Sky Gadgets! I am browsing your website and want to make an order.')}" target="_blank" rel="noopener">
                      ${WA_SVG} Order on WhatsApp (${cfg.whatsappDisplay})
                    </a>
                  </div>
                </nav>
              </div>
            </div>
          </div>

          <!-- Mobile Expandable Search Strip -->
          <div class="mobile-search-bar" id="mobile-search-bar">
            <form class="search-box" id="mobile-search-form" autocomplete="off">
              <input type="search" id="mobile-search-input" placeholder="Search MacBooks, iPhones, Samsung, AirPods, PS5..." aria-label="Search products">
              <button type="submit" class="search-submit-btn">Go</button>
            </form>
            <div class="search-suggestions" id="mobile-search-suggestions" style="left:14px;right:14px;"></div>
          </div>

          <!-- Desktop Quick Category Ribbon -->
          <div class="desktop-cat-ribbon">
            <div class="container cat-ribbon-inner">
              <div class="cat-ribbon-links">
                <a href="index.html" class="${activePage === 'home' ? 'active' : ''}">Home</a>
                <a href="shop.html?category=apple" class="${activePage === 'apple' ? 'active' : ''}">Apple Store</a>
                <a href="shop.html?category=laptops" class="${activePage === 'laptops' ? 'active' : ''}">Laptops &amp; MacBooks</a>
                <a href="shop.html?category=iphones" class="${activePage === 'iphones' ? 'active' : ''}">iPhones &amp; Phones</a>
                <a href="shop.html?category=ipads" class="${activePage === 'ipads' ? 'active' : ''}">Apple iPads</a>
                <a href="shop.html?category=airpods" class="${activePage === 'airpods' ? 'active' : ''}">AirPods &amp; Audio</a>
                <a href="shop.html?category=gaming" class="${activePage === 'gaming' ? 'active' : ''}">PS5 &amp; Gaming</a>
                <a href="brands.html" class="${activePage === 'brands' ? 'active' : ''}">All Brands</a>
              </div>
              <a href="shop.html?category=budget" class="cat-ribbon-promo">Offers Below ₦1,000,000</a>
            </div>
          </div>
        </header>
      `;
    }

    if (footerHost) {
      footerHost.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div class="footer-col">
                <a href="index.html" class="footer-brand-badge">
                  <img src="assets/images/logo-skygadgets-nav.png" alt="Sky Gadgets">
                </a>
                <p style="font-size:0.84rem;color:#94A3B8;margin-bottom:14px;line-height:1.6;">
                  Sky Gadgets Hub is your trusted Port Harcourt and nationwide destination for verified UK Used &amp; Brand New MacBooks, iPhones, Samsung Galaxy Ultra, Apple iPads, AirPods, HP/Dell/Lenovo laptops, and PlayStation 5 consoles.
                </p>
                <div class="footer-contact-item"><strong>Shop Address:</strong> <span>${cfg.location}</span></div>
                <div class="footer-contact-item"><strong>Phone / WhatsApp:</strong> <a href="tel:${cfg.whatsappRaw}">${cfg.whatsappDisplay}</a></div>
                <div class="footer-contact-item"><strong>Email:</strong> <a href="mailto:${cfg.email}">${cfg.email}</a></div>
                <div class="footer-social-row">
                  <a class="footer-social-pill" href="${cfg.instagramUrl}" target="_blank" rel="noopener" aria-label="Sky Gadgets Hub on Instagram">${IG_SVG} <span>Instagram</span></a>
                  <a class="footer-social-pill" href="${cfg.tiktokUrl}" target="_blank" rel="noopener" aria-label="Sky Gadgets Hub on TikTok">${TT_SVG} <span>TikTok</span></a>
                  <a class="footer-social-pill" href="${SkyAPI.buildWhatsAppUrl('Hello Sky Gadgets Hub! I saw your website.')}" target="_blank" rel="noopener" aria-label="Sky Gadgets Hub on WhatsApp">${WA_SVG} <span>WhatsApp</span></a>
                </div>
              </div>

              <div class="footer-col">
                <h4>Company</h4>
                <ul class="footer-links">
                  <li><a href="about.html">About Sky Gadgets</a></li>
                  <li><a href="contact.html">Contact Us</a></li>
                  <li><a href="brands.html">Shop All Brands</a></li>
                  <li><a href="shop.html?category=deals">Flash Deals &amp; Offers</a></li>
                  <li><a href="about.html#quality">24-Point Quality Check</a></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Support</h4>
                <ul class="footer-links">
                  <li><a href="help.html">Need Help / Support Center</a></li>
                  <li><a href="track-order.html">Track Your Order</a></li>
                  <li><a href="help.html#returns">Returns &amp; Warranty</a></li>
                  <li><a href="help.html#faq">Frequently Asked Questions</a></li>
                  <li><a href="${SkyAPI.buildWhatsAppUrl('Hello Sky Gadgets! I need customer support.')}" target="_blank" rel="noopener">WhatsApp Live Support</a></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Shop Categories</h4>
                <ul class="footer-links">
                  <li><a href="shop.html?category=laptops">MacBooks &amp; Laptops</a></li>
                  <li><a href="shop.html?category=iphones">iPhones &amp; Smartphones</a></li>
                  <li><a href="shop.html?category=ipads">Apple iPads</a></li>
                  <li><a href="shop.html?category=airpods">AirPods &amp; Audio</a></li>
                  <li><a href="shop.html?category=gaming">PS5 &amp; Console Gaming</a></li>
                  <li><a href="shop.html?category=accessories">Anker Accessories</a></li>
                </ul>
              </div>
            </div>

            <div class="footer-bottom">
              <div>&copy; ${new Date().getFullYear()} Sky Gadgets Hub. All rights reserved. • Built by <strong style="color:#38BDF8;">${cfg.agencyCredit}</strong></div>
              <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;">
                <span>Shop AA14, Everyday Supermarket, Choba, PH</span>
                <span>100% Genuine Hardware</span>
              </div>
            </div>
          </div>
        </footer>

        <!-- STICKY FLOATING WHATSAPP BUTTON -->
        <a class="floating-whatsapp"
           href="${SkyAPI.buildWhatsAppUrl('Hello Sky Gadgets! I am on your website and would like to order or ask about a gadget.')}"
           target="_blank"
           rel="noopener"
           aria-label="Chat with Sky Gadgets on WhatsApp">
          <span class="floating-wa-tooltip">Chat on WhatsApp • ${cfg.whatsappDisplay}</span>
          <span class="floating-wa-circle">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.88 11.88 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.18-3.47-8.42zM12.07 21.8h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.87 9.87 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.45 9.88-9.91 9.88zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/></svg>
          </span>
        </a>
      `;
    }

    mountDrawersAndModals();
    bindChromeEvents();
    updateHeaderBadges();
    if (typeof SkyAuth !== 'undefined') SkyAuth.updateAccountButton();
  }

  function mountDrawersAndModals() {
    if (document.getElementById('sky-overlays-root')) return;
    const root = document.createElement('div');
    root.id = 'sky-overlays-root';
    root.innerHTML = `
      <div class="drawer-backdrop" id="sky-drawer-backdrop"></div>

      <!-- Shopping Cart Drawer -->
      <aside class="side-drawer" id="sky-cart-drawer" aria-label="Shopping Cart">
        <div class="drawer-header">
          <h3>Your Cart (<span id="drawer-cart-count">0</span>)</h3>
          <button type="button" class="icon-btn" id="close-cart-btn" aria-label="Close Cart">${ICONS.close}</button>
        </div>
        <div class="drawer-body" id="cart-drawer-items"></div>
        <div class="drawer-footer" id="cart-drawer-footer"></div>
      </aside>

      <!-- Wishlist Drawer -->
      <aside class="side-drawer" id="sky-wishlist-drawer" aria-label="Saved Gadgets">
        <div class="drawer-header">
          <h3>Saved Gadgets (<span id="drawer-wishlist-count">0</span>)</h3>
          <button type="button" class="icon-btn" id="close-wishlist-btn" aria-label="Close Wishlist">${ICONS.close}</button>
        </div>
        <div class="drawer-body" id="wishlist-drawer-items"></div>
      </aside>

      <!-- Quick View Modal -->
      <div class="modal-overlay" id="sky-quickview-modal" role="dialog" aria-modal="true">
        <div class="modal-box" id="quickview-modal-content"></div>
      </div>

      <!-- Express Checkout Modal -->
      <div class="modal-overlay" id="sky-checkout-modal" role="dialog" aria-modal="true">
        <div class="modal-box" id="checkout-modal-content"></div>
      </div>

      <!-- Image Lightbox Modal -->
      <div class="modal-overlay" id="sky-lightbox-modal" role="dialog" aria-modal="true">
        <div class="modal-box" style="max-width:720px;padding:12px;background:#0B132B;text-align:center;">
          <button type="button" class="modal-close-btn" id="close-lightbox-btn" style="background:rgba(255,255,255,0.16);color:#fff;">✕</button>
          <img id="lightbox-img" src="" alt="Product zoom" style="width:100%;max-height:76vh;object-fit:contain;border-radius:12px;background:#fff;">
          <p id="lightbox-caption" style="color:#E2E8F0;font-size:0.86rem;font-weight:600;margin-top:10px;"></p>
        </div>
      </div>
    `;
    document.body.appendChild(root);
  }

  function bindChromeEvents() {
    const navToggle = document.getElementById('compact-nav-toggle');
    const navDrop = document.getElementById('compact-nav-dropdown');
    const iconSlot = document.getElementById('hamburger-icon-slot');

    function setNavOpen(open) {
      if (!navDrop || !navToggle) return;
      navDrop.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (iconSlot) iconSlot.innerHTML = open ? ICONS.close : ICONS.menu;
    }

    if (navToggle) {
      navToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        setNavOpen(!navDrop.classList.contains('open'));
      });
    }

    document.addEventListener('click', (e) => {
      if (navDrop && navDrop.classList.contains('open') && !navDrop.contains(e.target) && e.target !== navToggle) {
        setNavOpen(false);
      }
      document.querySelectorAll('.search-suggestions.open').forEach(el => {
        if (!el.parentElement.contains(e.target)) el.classList.remove('open');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setNavOpen(false);
        closeAllDrawers();
        closeAllModals();
      }
    });

    const mobSearchBtn = document.getElementById('mobile-search-toggle');
    const mobSearchBar = document.getElementById('mobile-search-bar');
    if (mobSearchBtn && mobSearchBar) {
      mobSearchBtn.addEventListener('click', () => {
        mobSearchBar.classList.toggle('open');
        if (mobSearchBar.classList.contains('open')) {
          document.getElementById('mobile-search-input')?.focus();
        }
      });
    }

    bindSearch('desktop-search-form', 'desktop-search-input', 'desktop-search-suggestions');
    bindSearch('mobile-search-form', 'mobile-search-input', 'mobile-search-suggestions');

    document.getElementById('open-cart-btn')?.addEventListener('click', openCartDrawer);
    document.getElementById('close-cart-btn')?.addEventListener('click', closeAllDrawers);
    document.getElementById('open-wishlist-btn')?.addEventListener('click', openWishlistDrawer);
    document.getElementById('close-wishlist-btn')?.addEventListener('click', closeAllDrawers);
    document.getElementById('open-account-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (typeof SkyAuth !== 'undefined') SkyAuth.openModal('signin');
    });
    document.getElementById('nav-auth-trigger')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setNavOpen(false);
      if (typeof SkyAuth !== 'undefined') SkyAuth.openModal('signin');
    });
    document.getElementById('sky-drawer-backdrop')?.addEventListener('click', closeAllDrawers);

    ['sky-quickview-modal', 'sky-checkout-modal', 'sky-lightbox-modal'].forEach(id => {
      const m = document.getElementById(id);
      if (m) {
        m.addEventListener('click', (e) => {
          if (e.target === m) m.classList.remove('open');
        });
      }
    });
    document.getElementById('close-lightbox-btn')?.addEventListener('click', () => {
      document.getElementById('sky-lightbox-modal')?.classList.remove('open');
    });
  }

  function bindSearch(formId, inputId, suggId) {
    const form = document.getElementById(formId);
    const input = document.getElementById(inputId);
    const sugg = document.getElementById(suggId);
    if (!form || !input || !sugg) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (q) window.location.href = `shop.html?q=${encodeURIComponent(q)}`;
    });

    input.addEventListener('input', async () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) {
        sugg.classList.remove('open');
        return;
      }
      if (!state.allProducts.length) {
        state.allProducts = await SkyAPI.getProducts();
      }
      const matches = state.allProducts.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
      ).slice(0, 6);

      if (!matches.length) {
        sugg.innerHTML = `<div style="padding:14px;font-size:0.84rem;color:#64748B;">No gadgets matched "<strong>${escapeHtml(q)}</strong>". Try MacBook, iPhone, Samsung, AirPods, iPad, or PS5.</div>`;
      } else {
        sugg.innerHTML = matches.map(p => `
          <a class="suggestion-item" href="product.html?id=${encodeURIComponent(p.id)}">
            <img src="${p.images[0].src}" alt="${escapeHtml(p.shortTitle)}">
            <div class="suggestion-meta">
              <div class="suggestion-title">${escapeHtml(p.shortTitle)}</div>
              <div class="suggestion-price">${SkyAPI.formatNaira(p.price)}</div>
            </div>
          </a>
        `).join('') + `
          <a href="shop.html?q=${encodeURIComponent(q)}" style="display:block;text-align:center;padding:10px;font-size:0.8rem;font-weight:700;color:#0284C7;background:#F0F9FF;">
            View all results for "${escapeHtml(q)}" →
          </a>
        `;
      }
      sugg.classList.add('open');
    });
  }

  /* ========================================================================
     PRODUCT CARD TEMPLATE
     ======================================================================== */
  function renderProductCard(p) {
    const isWished = state.wishlist.includes(p.id);
    const waText = `Hello Sky Gadgets! I would like to order: ${p.title} (${SkyAPI.formatNaira(p.price)}). Is it available?`;
    const stars = '★'.repeat(Math.round(p.rating || 5)) + '☆'.repeat(5 - Math.round(p.rating || 5));

    return `
      <article class="product-card" data-product-id="${p.id}">
        <div class="product-media">
          ${p.badge ? `<span class="card-badge-top-left">${escapeHtml(p.badge)}</span>` : ''}
          ${p.discount > 0 ? `<span class="card-badge-discount">-${p.discount}%</span>` : ''}
          <button type="button" class="card-wishlist-btn ${isWished ? 'active' : ''}" data-action="wishlist" data-id="${p.id}" aria-label="Save ${escapeHtml(p.shortTitle)}">
            ${isWished ? ICONS.heartFill : ICONS.heart}
          </button>

          <a class="product-media-link" href="product.html?id=${encodeURIComponent(p.id)}">
            <img src="${p.images[0].src}" alt="${escapeHtml(p.shortTitle)}" loading="lazy">
          </a>

          <div class="card-media-actions">
            <button type="button" class="card-wa-btn" data-action="wa-order" data-id="${p.id}">
              ${WA_SVG} <span>Order via WhatsApp</span>
            </button>
            <button type="button" class="card-quickview-btn" data-action="quickview" data-id="${p.id}" aria-label="Quick view ${escapeHtml(p.shortTitle)}" title="Quick View">
              ${ICONS.eye}
            </button>
          </div>
        </div>

        <div class="product-body">
          <div class="product-cat-eyebrow">${escapeHtml(p.categoryLabel)}</div>
          <a class="product-title" href="product.html?id=${encodeURIComponent(p.id)}">${escapeHtml(p.title)}</a>
          <div class="product-rating">
            <span class="stars" aria-label="${p.rating} out of 5 stars">${stars}</span>
            <span>(${p.reviewsCount || 0})</span>
          </div>
          <div class="product-pricing">
            <div class="price-current">${SkyAPI.formatNaira(p.price)}</div>
            ${p.oldPrice && p.oldPrice > p.price ? `<div class="price-old">${SkyAPI.formatNaira(p.oldPrice)}</div>` : ''}
          </div>
          <button type="button" class="card-add-btn" data-action="add-cart" data-id="${p.id}">
            ${ICONS.cartSm} Add to Cart
          </button>
        </div>
      </article>
    `;
  }

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;

    if (action === 'add-cart' && id) {
      const product = await SkyAPI.getProductById(id);
      if (product) addToCart(product);
    } else if (action === 'wa-order' && id) {
      const product = await SkyAPI.getProductById(id);
      if (product) {
        await launchWhatsAppOrder([{
          id: product.id,
          title: product.shortTitle || product.title,
          storage: product.variants?.storage?.[0]?.label || 'Standard',
          color: product.variants?.colors?.[0]?.name || 'Original Finish',
          condition: product.condition,
          price: product.price,
          qty: 1
        }]);
      }
    } else if (action === 'wishlist' && id) {
      toggleWishlist(id, btn);
    } else if (action === 'quickview' && id) {
      const product = await SkyAPI.getProductById(id);
      if (product) openQuickView(product);
    }
  });

  /* ========================================================================
     CART & WISHLIST MANAGEMENT
     ======================================================================== */
  function addToCart(product, opts = {}) {
    const storageLabel = opts.storage || (product.variants?.storage?.[0]?.label || 'Standard');
    const colorLabel = opts.color || (product.variants?.colors?.[0]?.name || 'Default');
    const conditionLabel = opts.condition || product.condition;
    const unitPrice = opts.price || product.price;
    const qty = opts.qty || 1;
    const key = `${product.id}__${storageLabel}__${colorLabel}__${conditionLabel}`;

    const existing = state.cart.find(item => item.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        key,
        id: product.id,
        title: product.shortTitle || product.title,
        image: product.images[0].src,
        storage: storageLabel,
        color: colorLabel,
        condition: conditionLabel,
        price: unitPrice,
        qty
      });
    }
    persistState();
    showToast(`Added "${product.shortTitle}" to cart`);
    if (opts.openDrawer) openCartDrawer();
  }

  function updateCartQty(key, delta) {
    const idx = state.cart.findIndex(i => i.key === key);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    persistState();
    renderCartDrawer();
  }

  function removeCartItem(key) {
    state.cart = state.cart.filter(i => i.key !== key);
    persistState();
    renderCartDrawer();
  }

  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    let added = false;
    if (idx === -1) {
      state.wishlist.push(productId);
      added = true;
    } else {
      state.wishlist.splice(idx, 1);
    }
    persistState();

    document.querySelectorAll(`[data-action="wishlist"][data-id="${productId}"]`).forEach(el => {
      el.classList.toggle('active', added);
      el.innerHTML = added ? ICONS.heartFill : ICONS.heart;
    });
    showToast(added ? 'Saved to Wishlist' : 'Removed from Wishlist');
  }

  function updateHeaderBadges() {
    const cartTotalQty = state.cart.reduce((sum, i) => sum + i.qty, 0);
    const cBadge = document.getElementById('cart-badge');
    if (cBadge) {
      cBadge.textContent = cartTotalQty;
      cBadge.classList.toggle('empty', cartTotalQty === 0);
    }
    const wBadge = document.getElementById('wishlist-badge');
    if (wBadge) {
      wBadge.textContent = state.wishlist.length;
      wBadge.classList.toggle('empty', state.wishlist.length === 0);
    }
  }

  function openCartDrawer() {
    closeAllDrawers();
    renderCartDrawer();
    document.getElementById('sky-drawer-backdrop')?.classList.add('open');
    document.getElementById('sky-cart-drawer')?.classList.add('open');
  }

  function renderCartDrawer() {
    const body = document.getElementById('cart-drawer-items');
    const footer = document.getElementById('cart-drawer-footer');
    const countEl = document.getElementById('drawer-cart-count');
    if (!body || !footer) return;

    const totalQty = state.cart.reduce((s, i) => s + i.qty, 0);
    const subtotal = state.cart.reduce((s, i) => s + (i.price * i.qty), 0);
    if (countEl) countEl.textContent = totalQty;

    if (!state.cart.length) {
      body.innerHTML = `
        <div class="empty-state" style="margin-top:24px;">
          <p style="font-weight:700;color:#0F172A;margin-bottom:4px;">Your Sky Gadgets cart is empty</p>
          <p style="font-size:0.82rem;margin-bottom:14px;">Explore clean MacBooks, iPhones, Samsung Ultra, AirPods, Apple iPads &amp; PS5 consoles.</p>
          <a href="shop.html" class="btn btn-primary" style="font-size:0.82rem;padding:9px 16px;">Start Shopping</a>
        </div>
      `;
      footer.innerHTML = '';
      return;
    }

    body.innerHTML = state.cart.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${escapeHtml(item.title)}">
        <div class="cart-item-details">
          <a href="product.html?id=${encodeURIComponent(item.id)}" class="cart-item-title">${escapeHtml(item.title)}</a>
          <div class="cart-item-variant">${escapeHtml(item.storage)} • ${escapeHtml(item.color)}</div>
          <div class="cart-item-row">
            <strong style="color:#0369A1;font-size:0.88rem;">${SkyAPI.formatNaira(item.price * item.qty)}</strong>
            <div style="display:flex;align-items:center;gap:6px;">
              <div class="qty-stepper" style="height:28px;">
                <button type="button" style="width:26px;height:26px;font-size:0.85rem;" onclick="SkyApp.updateCartQty('${item.key}', -1)">−</button>
                <span style="min-width:24px;font-size:0.8rem;">${item.qty}</span>
                <button type="button" style="width:26px;height:26px;font-size:0.85rem;" onclick="SkyApp.updateCartQty('${item.key}', 1)">+</button>
              </div>
              <button type="button" onclick="SkyApp.removeCartItem('${item.key}')" style="color:#EF4444;font-size:0.78rem;font-weight:700;" aria-label="Remove item">✕</button>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    const waSummaryLines = state.cart.map((i, idx) =>
      `${idx + 1}. ${i.title} (${i.storage}, ${i.color}) x${i.qty} — ${SkyAPI.formatNaira(i.price * i.qty)}`
    ).join('\n');
    const waOrderMsg = `Hello Sky Gadgets! I want to place an order from your website:\n\n${waSummaryLines}\n\nTotal: ${SkyAPI.formatNaira(subtotal)}\nPlease confirm availability & delivery.`;

    footer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:0.86rem;font-weight:700;color:#475569;">Subtotal</span>
        <strong style="font-size:1.18rem;color:#0F172A;">${SkyAPI.formatNaira(subtotal)}</strong>
      </div>
      <div style="font-size:0.74rem;color:#15803D;font-weight:600;">Same-day delivery available in Port Harcourt (Choba &amp; Environs)</div>
      <button type="button" class="btn btn-primary" style="width:100%;" onclick="SkyApp.openCheckoutModal()">
        Proceed to Checkout
      </button>
      <button type="button" class="btn btn-whatsapp" style="width:100%;" onclick="SkyApp.checkoutCartViaWhatsApp()">
        ${WA_SVG} Checkout via WhatsApp (Auto Tracking Token)
      </button>
    `;
  }

  async function openWishlistDrawer() {
    closeAllDrawers();
    const body = document.getElementById('wishlist-drawer-items');
    const countEl = document.getElementById('drawer-wishlist-count');
    if (countEl) countEl.textContent = state.wishlist.length;

    if (!state.allProducts.length) state.allProducts = await SkyAPI.getProducts();
    const saved = state.allProducts.filter(p => state.wishlist.includes(p.id));

    if (!saved.length) {
      body.innerHTML = `
        <div class="empty-state" style="margin-top:24px;">
          <p style="font-weight:700;color:#0F172A;margin-bottom:4px;">No saved gadgets yet</p>
          <p style="font-size:0.82rem;">Tap the heart icon on any MacBook, iPhone, Samsung, iPad, AirPods or PS5 to save it here.</p>
        </div>
      `;
    } else {
      body.innerHTML = saved.map(p => `
        <div class="cart-item">
          <img src="${p.images[0].src}" alt="${escapeHtml(p.shortTitle)}">
          <div class="cart-item-details">
            <a href="product.html?id=${encodeURIComponent(p.id)}" class="cart-item-title">${escapeHtml(p.shortTitle)}</a>
            <div style="font-weight:800;color:#0369A1;font-size:0.9rem;margin:4px 0;">${SkyAPI.formatNaira(p.price)}</div>
            <div style="display:flex;gap:8px;margin-top:6px;">
              <button type="button" class="btn btn-primary" style="padding:5px 10px;font-size:0.74rem;" data-action="add-cart" data-id="${p.id}">Add to Cart</button>
              <button type="button" class="btn btn-outline-sky" style="padding:5px 10px;font-size:0.74rem;" onclick="SkyApp.toggleWishlist('${p.id}');SkyApp.openWishlistDrawer();">Remove</button>
            </div>
          </div>
        </div>
      `).join('');
    }

    document.getElementById('sky-drawer-backdrop')?.classList.add('open');
    document.getElementById('sky-wishlist-drawer')?.classList.add('open');
  }

  function closeAllDrawers() {
    document.getElementById('sky-drawer-backdrop')?.classList.remove('open');
    document.getElementById('sky-cart-drawer')?.classList.remove('open');
    document.getElementById('sky-wishlist-drawer')?.classList.remove('open');
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    document.body.style.overflow = '';
  }

  /* ========================================================================
     QUICK VIEW MODAL
     ======================================================================== */
  function openQuickView(product) {
    const modal = document.getElementById('sky-quickview-modal');
    const content = document.getElementById('quickview-modal-content');
    if (!modal || !content) return;

    const waText = `Hello Sky Gadgets! I want to order ${product.title} (${SkyAPI.formatNaira(product.price)}).`;

    content.innerHTML = `
      <button type="button" class="modal-close-btn" onclick="document.getElementById('sky-quickview-modal').classList.remove('open')">✕</button>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px;align-items:center;">
        <div>
          <img id="qv-main-img" src="${product.images[0].src}" alt="${escapeHtml(product.shortTitle)}" style="width:100%;aspect-ratio:1/1;object-fit:contain;border-radius:14px;border:1px solid #E2E8F0;background:#fff;">
          ${product.images.length > 1 ? `
            <div style="display:flex;gap:8px;margin-top:8px;">
              ${product.images.map((img, i) => `
                <button type="button" onclick="document.getElementById('qv-main-img').src='${img.src}'" style="width:52px;height:52px;border-radius:8px;overflow:hidden;border:2px solid ${i===0?'#0284C7':'#E2E8F0'};background:#fff;">
                  <img src="${img.src}" alt="${escapeHtml(img.label)}" style="width:100%;height:100%;object-fit:contain;">
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <div>
          <div style="font-size:0.72rem;font-weight:800;color:#0284C7;text-transform:uppercase;margin-bottom:4px;">${escapeHtml(product.brand)} • ${escapeHtml(product.condition)}</div>
          <h3 style="font-size:1.1rem;font-weight:800;color:#0B132B;line-height:1.3;margin-bottom:10px;">${escapeHtml(product.title)}</h3>
          <div style="font-size:1.4rem;font-weight:900;color:#0369A1;">${SkyAPI.formatNaira(product.price)}</div>
          ${product.oldPrice > product.price ? `<div style="font-size:0.84rem;color:#94A3B8;text-decoration:line-through;margin-bottom:10px;">${SkyAPI.formatNaira(product.oldPrice)}</div>` : ''}
          <ul class="key-features-list" style="margin:10px 0 14px;">
            ${(product.keyFeatures || []).slice(0, 3).map(f => `<li>${escapeHtml(f)}</li>`).join('')}
          </ul>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button type="button" class="btn btn-primary" onclick="SkyApp.addFromQuickView('${product.id}')">${ICONS.cartSm} Add to Cart</button>
            <button type="button" class="btn btn-whatsapp" data-action="wa-order" data-id="${product.id}">${WA_SVG} Order via WhatsApp</button>
            <a class="btn btn-outline-sky" href="product.html?id=${encodeURIComponent(product.id)}">View Full Details &amp; Angles →</a>
          </div>
        </div>
      </div>
    `;
    modal.classList.add('open');
  }

  async function addFromQuickView(id) {
    const p = await SkyAPI.getProductById(id);
    if (p) {
      addToCart(p, { openDrawer: true });
      document.getElementById('sky-quickview-modal')?.classList.remove('open');
    }
  }

  /* ========================================================================
     EXPRESS CHECKOUT MODAL
     ======================================================================== */
  function openCheckoutModal(directItems = null) {
    closeAllDrawers();
    const items = directItems || state.cart;
    if (!items.length) {
      showToast('Add a gadget to your cart first!');
      return;
    }

    const total = items.reduce((s, i) => s + (i.price * i.qty), 0);
    const modal = document.getElementById('sky-checkout-modal');
    const content = document.getElementById('checkout-modal-content');
    if (!modal || !content) return;
    const activeUser = typeof SkyAuth !== 'undefined' ? SkyAuth.getCurrentUser() : null;

    content.innerHTML = `
      <button type="button" class="modal-close-btn" onclick="document.getElementById('sky-checkout-modal').classList.remove('open')">✕</button>
      <div style="margin-bottom:16px;">
        <span class="pill-brand">SKY GADGETS CHECKOUT</span>
        <h2 style="font-size:1.3rem;font-weight:800;margin-top:6px;">Complete Your Order</h2>
        <p style="font-size:0.82rem;color:#64748B;">Fast confirmation in Port Harcourt (Choba) &amp; insured nationwide delivery.</p>
      </div>

      <div style="background:#F0F9FF;border:1px solid #BAE6FD;border-radius:12px;padding:12px 14px;margin-bottom:16px;">
        <div style="font-size:0.78rem;font-weight:800;color:#0369A1;margin-bottom:6px;">ORDER SUMMARY (${items.reduce((s,i)=>s+i.qty,0)} item${items.length>1?'s':''})</div>
        ${items.map(i => `
          <div style="display:flex;justify-content:space-between;font-size:0.82rem;padding:3px 0;gap:10px;">
            <span>${escapeHtml(i.title)} <small style="color:#64748B;">(${escapeHtml(i.storage || 'Std')} × ${i.qty})</small></span>
            <strong>${SkyAPI.formatNaira(i.price * i.qty)}</strong>
          </div>
        `).join('')}
        <div style="display:flex;justify-content:space-between;border-top:1px solid #BAE6FD;margin-top:8px;padding-top:8px;font-size:0.98rem;">
          <strong>Total Payable</strong>
          <strong style="color:#0369A1;">${SkyAPI.formatNaira(total)}</strong>
        </div>
      </div>

      <form id="sky-checkout-form" class="form-grid">
        <div class="form-grid two-col">
          <div class="form-field">
            <label for="co-name">Full Name *</label>
            <input id="co-name" name="customerName" required placeholder="e.g. Promise Amadi" value="${escapeHtml(activeUser?.name || '')}">
          </div>
          <div class="form-field">
            <label for="co-phone">Phone / WhatsApp Number *</label>
            <input id="co-phone" name="phone" required placeholder="e.g. 0812 080 6046" value="${escapeHtml(activeUser?.phone || '')}">
          </div>
        </div>
        <div class="form-grid two-col">
          <div class="form-field">
            <label for="co-email">Email Address *</label>
            <input id="co-email" type="email" name="email" required placeholder="you@example.com" value="${escapeHtml(activeUser?.email || '')}">
          </div>
          <div class="form-field">
            <label for="co-method">Delivery / Pickup Method *</label>
            <select id="co-method" name="deliveryMethod">
              <option value="Port Harcourt Express Rider">Port Harcourt Express Rider (Same Day)</option>
              <option value="Shop AA14 Everyday Supermarket Pickup (Choba, PH)">Pickup at Shop AA14, Everyday Supermarket, Choba, PH</option>
              <option value="Nationwide Insured Waybill">Nationwide Insured Waybill (24–48 hrs)</option>
            </select>
          </div>
        </div>
        <div class="form-field">
          <label for="co-address">Delivery Address / State *</label>
          <input id="co-address" name="deliveryLocation" required placeholder="Street, Area (e.g. Choba / GRA, Port Harcourt or Lagos/Abuja)">
        </div>
        <div class="form-field">
          <label for="co-payment">Preferred Payment Method</label>
          <select id="co-payment" name="paymentMethod">
            <option value="Bank Transfer (Instant Verification)">Bank Transfer (Instant Verification)</option>
            <option value="Pay on Delivery / Pickup (Port Harcourt)">Pay on Delivery / Store Pickup (Port Harcourt)</option>
            <option value="Confirm & Pay via WhatsApp">Confirm &amp; Pay via WhatsApp</option>
          </select>
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;margin-top:6px;padding:13px;">
          Place Order &amp; Generate Tracking ID
        </button>
      </form>
    `;

    modal.classList.add('open');

    document.getElementById('sky-checkout-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        customerName: fd.get('customerName'),
        phone: fd.get('phone'),
        email: fd.get('email'),
        deliveryMethod: fd.get('deliveryMethod'),
        deliveryLocation: fd.get('deliveryLocation'),
        paymentMethod: fd.get('paymentMethod'),
        items,
        total
      };

      const res = await SkyAPI.createOrder(payload);
      const order = res.order;
      if (!directItems) {
        state.cart = [];
        persistState();
      }

      const itemsText = items.map(i => `• ${i.title} (${i.storage || 'Std'}) x${i.qty} = ${SkyAPI.formatNaira(i.price * i.qty)}`).join('\n');
      const waReceipt = `Hello Sky Gadgets! I just placed an order on your website.\n\nOrder ID: ${order.orderId}\nName: ${payload.customerName}\nPhone: ${payload.phone}\nDelivery: ${payload.deliveryMethod} — ${payload.deliveryLocation}\nPayment: ${payload.paymentMethod}\n\nItems:\n${itemsText}\n\nTotal: ${SkyAPI.formatNaira(total)}`;

      content.innerHTML = `
        <button type="button" class="modal-close-btn" onclick="document.getElementById('sky-checkout-modal').classList.remove('open')">✕</button>
        <div style="text-align:center;padding:10px 4px;">
          <div style="width:56px;height:56px;border-radius:50%;background:#DCFCE7;color:#16A34A;display:flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:800;margin:0 auto 12px;">✓</div>
          <h2 style="font-size:1.35rem;font-weight:800;color:#0B132B;">Order Placed Successfully</h2>
          <p style="font-size:0.86rem;color:#475569;margin-top:6px;">Save your Tracking ID below and tap WhatsApp for instant dispatch confirmation.</p>
          <div style="background:#F0F9FF;border:1.5px dashed #0284C7;border-radius:12px;padding:14px;margin:16px 0;">
            <div style="font-size:0.72rem;font-weight:800;color:#0369A1;letter-spacing:0.06em;">YOUR SKY GADGETS TRACKING ID</div>
            <div style="font-size:1.55rem;font-weight:900;color:#0B132B;letter-spacing:0.05em;margin-top:2px;">${order.orderId}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <a class="btn btn-whatsapp" style="width:100%;" href="${SkyAPI.buildWhatsAppUrl(waReceipt)}" target="_blank" rel="noopener">
              ${WA_SVG} Send Order Receipt on WhatsApp
            </a>
            <a class="btn btn-outline-sky" style="width:100%;" href="track-order.html?id=${encodeURIComponent(order.orderId)}">
              Track Order Status
            </a>
          </div>
        </div>
      `;
    });
  }

  function openLightbox(src, caption = '') {
    const modal = document.getElementById('sky-lightbox-modal');
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    if (img) img.src = src;
    if (cap) cap.textContent = caption;
    modal?.classList.add('open');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderStoreMapCard(mountId) {
    const host = document.getElementById(mountId);
    if (!host) return;
    const cfg = SkyAPI.STORE_CONFIG;
    const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(cfg.mapQuery)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
    const directMapUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(cfg.mapQuery)}&travelmode=driving`;

    host.innerHTML = `
      <section class="store-map-card" aria-label="Sky Gadgets Hub Physical Shop Location">
        <div class="store-map-info">
          <span class="pill-brand">VISIT OUR PHYSICAL SHOP</span>
          <h2 class="store-map-title">Shop AA14, Everyday Supermarket, Choba, PH</h2>
          <p class="store-map-desc">Walk into our store inside Everyday Supermarket, Choba, Port Harcourt to inspect your MacBook, iPhone, Samsung Ultra, Apple iPad, AirPods, or PS5 in person. Tap below to turn on your location and see live driving/walking minutes straight to our door.</p>
          <div id="${mountId}-eta" class="store-map-eta" style="display:none;"></div>
          <div class="store-map-actions">
            <button type="button" class="btn btn-primary" id="${mountId}-gps-btn">Get Live Directions &amp; Travel Time</button>
            <a class="btn btn-outline-sky" href="${directMapUrl}" target="_blank" rel="noopener">Open in Google Maps</a>
          </div>
        </div>
        <div class="store-map-frame-wrap">
          <iframe
            title="Map to Shop AA14, Everyday Supermarket, Choba, Port Harcourt"
            src="${embedSrc}"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            allowfullscreen>
          </iframe>
        </div>
      </section>
    `;

    document.getElementById(`${mountId}-gps-btn`)?.addEventListener('click', () => {
      const etaBox = document.getElementById(`${mountId}-eta`);
      if (!navigator.geolocation) {
        window.open(directMapUrl, '_blank', 'noopener');
        return;
      }
      if (etaBox) {
        etaBox.style.display = 'block';
        etaBox.textContent = 'Detecting your live location to calculate travel time to Everyday Supermarket, Choba...';
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat1 = pos.coords.latitude;
          const lon1 = pos.coords.longitude;
          const lat2 = cfg.shopCoords.lat;
          const lon2 = cfg.shopCoords.lng;
          // Haversine road-adjusted distance & realistic PH travel ETA
          const R = 6371;
          const dLat = (lat2 - lat1) * Math.PI / 180;
          const dLon = (lon2 - lon1) * Math.PI / 180;
          const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
          const straightKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          const roadKm = Math.max(0.2, straightKm * 1.28);
          const driveMin = Math.max(2, Math.round((roadKm / 30) * 60));
          const walkMin = Math.max(3, Math.round((roadKm / 4.8) * 60));
          const navUrl = `https://www.google.com/maps/dir/?api=1&origin=${lat1},${lon1}&destination=${encodeURIComponent(cfg.mapQuery)}&travelmode=driving`;

          if (etaBox) {
            etaBox.style.display = 'block';
            etaBox.innerHTML = `
              <strong>Estimated Distance: ${roadKm.toFixed(1)} km</strong> — approx. <strong>${driveMin} min drive</strong>${roadKm <= 5 ? ` (${walkMin} min walk)` : ''} to Shop AA14, Everyday Supermarket, Choba.
              <div style="margin-top:6px;"><a href="${navUrl}" target="_blank" rel="noopener" style="color:#0369A1;font-weight:800;text-decoration:underline;">Launch Turn-by-Turn Google Maps Navigation →</a></div>
            `;
          }
          window.open(navUrl, '_blank', 'noopener');
        },
        () => {
          if (etaBox) {
            etaBox.style.display = 'block';
            etaBox.innerHTML = `Location permission not granted — opening Google Maps directly so your phone can calculate live travel minutes. <a href="${directMapUrl}" target="_blank" rel="noopener" style="color:#0369A1;font-weight:800;text-decoration:underline;">Open Google Maps →</a>`;
          }
          window.open(directMapUrl, '_blank', 'noopener');
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }

  async function launchWhatsAppOrder(items, note = '') {
    const cleanItems = Array.isArray(items) ? items : [];
    if (!cleanItems.length) return null;
    const total = cleanItems.reduce((s, i) => s + (Number(i.price || 0) * Number(i.qty || 1)), 0);
    const res = await SkyAPI.createWhatsAppOrderToken({ items: cleanItems, total, note });
    showToast(`Order Token ${res.token} generated! Opening WhatsApp...`);
    window.open(res.whatsappUrl, '_blank', 'noopener');
    return res;
  }

  async function checkoutCartViaWhatsApp() {
    if (!state.cart.length) {
      showToast('Your cart is empty');
      return null;
    }
    const itemsCopy = state.cart.map(i => ({ ...i }));
    const res = await launchWhatsAppOrder(itemsCopy, 'Cart Checkout Order');
    return res;
  }

  return {
    WA_SVG,
    IG_SVG,
    TT_SVG,
    ICONS,
    renderChrome,
    renderProductCard,
    renderStoreMapCard,
    launchWhatsAppOrder,
    checkoutCartViaWhatsApp,
    addToCart,
    updateCartQty,
    removeCartItem,
    toggleWishlist,
    openCartDrawer,
    openWishlistDrawer,
    openQuickView,
    addFromQuickView,
    openCheckoutModal,
    openLightbox,
    showToast,
    escapeHtml
  };
})();
window.SkyApp = SkyApp;
